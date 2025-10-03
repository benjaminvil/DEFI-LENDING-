const { ethers } = require('ethers');
const TronWeb = require('tronweb');
const axios = require('axios');
const db = require('../db').client;

async function verifyEvmTx(txHash, requiredConfirmations = 1, rpcUrl) {
  try {
    if (!rpcUrl) return false;
    const provider = new ethers.JsonRpcProvider(rpcUrl);
    const receipt = await provider.getTransactionReceipt(txHash);
    if (!receipt) return false;
    if ((receipt.confirmations || 0) >= requiredConfirmations) return true;
    const blockNumber = receipt.blockNumber;
    if (!blockNumber) return false;
    const current = await provider.getBlockNumber();
    return (current - blockNumber) >= requiredConfirmations;
  } catch (err) {
    console.error('verifyEvmTx error', err.message || err);
    return false;
  }
}

async function verifyTronTx(txHash) {
  try {
    const tronFull = process.env.TRON_FULLNODE;
    if (!tronFull) return false;
    const tronWeb = new TronWeb({ fullHost: tronFull });
    const info = await tronWeb.trx.getTransactionInfo(txHash);
    if (!info) return false;
    return !!info.blockNumber;
  } catch (err) {
    console.error('verifyTronTx error', err.message || err);
    return false;
  }
}

async function verifyBtcTx(txHash) {
  try {
    const resp = await axios.get(`${process.env.BTC_API}/txs/${txHash}`);
    if (resp.data && (resp.data.confirmations || resp.data.confirmed)) {
      const confirmations = resp.data.confirmations || (resp.data.confirmed ? 1 : 0);
      return confirmations >= 1;
    }
    return false;
  } catch (err) {
    console.error('verifyBtcTx error', err.message || err);
    return false;
  }
}

async function verifyAndUpdate(paymentRow) {
  try {
    const { id, tx_hash, token, loan_id } = paymentRow;
    console.log('Verifying payment', tx_hash, token);

    let verified = false;
    const t = (token || '').toLowerCase();

    if (t.includes('btc') || t === 'btc') {
      verified = await verifyBtcTx(tx_hash);
    } else if (t.includes('tron') || t.includes('trc20')) {
      verified = await verifyTronTx(tx_hash);
    } else {
      const evmRpc = process.env.ETH_RPC || process.env.BSC_RPC || process.env.EVM_RPC;
      verified = await verifyEvmTx(tx_hash, 1, evmRpc);
    }

    if (verified) {
      await db.query('UPDATE payments SET status=$1, verified_at=NOW() WHERE id=$2', ['verified', id]);
      if (loan_id) {
        await db.query('UPDATE loans SET status=$1, payment_tx_hash=$2 WHERE id=$3', ['paid', tx_hash, loan_id]);
      }
      console.log('Payment verified', tx_hash);
    } else {
      console.log('Payment not verified yet:', tx_hash);
    }
  } catch (err) {
    console.error('verification error', err.message || err);
  }
}

module.exports = { verifyAndUpdate };