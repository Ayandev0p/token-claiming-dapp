import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { WalletService } from './wallet.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
  <div style="max-width:640px;margin:40px auto;font-family:system-ui">
    <h2>Token Claiming & Vesting</h2>
    <button (click)="connect()" [disabled]="connected()">{{ connected() ? 'Connected' : 'Connect Wallet' }}</button>
    <div *ngIf="connected()" style="margin-top:16px">
      <label>Allocation</label>
      <input type="number" [(ngModel)]="allocation" style="width:100%;padding:8px" />
      <label>Merkle Proof (JSON array of hex strings)</label>
      <textarea [(ngModel)]="proofJson" rows="5" style="width:100%;padding:8px"></textarea>
      <div style="margin-top:8px">
        <button (click)="check()">Check Eligibility</button>
        <button (click)="doClaim()">Claim</button>
      </div>
      <p *ngIf="status">{{ status }}</p>
    </div>
  </div>
  `
})
export class AppComponent {
  connected = signal(false);
  allocation = 0;
  proofJson = '[]';
  status = '';

  constructor(private w: WalletService) {}

  async connect() {
    try { await this.w.connect(); this.connected.set(true); }
    catch(e:any){ this.status = e.message || String(e); }
  }

  async check() {
    try {
      const proof = JSON.parse(this.proofJson);
      const ok = await this.w.isEligible(BigInt(this.allocation), proof);
      const v = await this.w.vested(BigInt(this.allocation));
      this.status = `Eligible: ${ok} • Vested: ${v.toString()}`;
    } catch(e:any){ this.status = e.message || String(e); }
  }

  async doClaim() {
    try {
      const proof = JSON.parse(this.proofJson);
      const r = await this.w.claim(BigInt(this.allocation), proof);
      this.status = `Claimed in tx ${r.hash || r.transactionHash}`;
    } catch(e:any){ this.status = e.message || String(e); }
  }
}
