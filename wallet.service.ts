import { Injectable } from '@angular/core';
import { ethers } from 'ethers';
import abi from '../abi/ClaimVesting.json';
import { environment } from '../environments/environment';

@Injectable({ providedIn: 'root' })
export class WalletService {
  provider?: ethers.BrowserProvider;
  signer?: ethers.Signer;
  contract?: ethers.Contract;
  account?: string;

  async connect() {
    const eth = (window as any).ethereum;
    if (!eth) throw new Error('No wallet');
    this.provider = new ethers.BrowserProvider(eth);
    await this.provider.send('eth_requestAccounts', []);
    const network = await this.provider.getNetwork();
    const currentChain = '0x' + network.chainId.toString(16);
    if (currentChain.toLowerCase() !== environment.chainIdHex.toLowerCase()) {
      await eth.request({ method: 'wallet_switchEthereumChain', params: [{ chainId: environment.chainIdHex }] });
    }
    this.signer = await this.provider.getSigner();
    this.account = await this.signer.getAddress();
    this.contract = new ethers.Contract(environment.claimVestingAddress, (abi as any).abi, this.signer);
  }

  async isEligible(allocation: bigint, proof: string[]) {
    if (!this.contract) throw new Error('not connected');
    return this.contract.isEligible(this.account, allocation, proof);
  }

  async vested(allocation: bigint) {
    if (!this.contract) throw new Error('not connected');
    const now = Math.floor(Date.now() / 1000);
    return this.contract.vested(allocation, now);
  }

  async claim(allocation: bigint, proof: string[]) {
    if (!this.contract) throw new Error('not connected');
    const tx = await this.contract.claim(allocation, proof);
    return tx.wait();
  }
}
