import { AfterViewChecked, Component, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AgentService } from '../../services/agent.service';
import { ApiService } from '../../services/api.service';
import {
  AgentChatRequest,
  AgentInvoicePreview,
  AgentMessage,
  ChatBubble
} from '../../models/agent.model';

@Component({
  selector: 'app-agent-chat',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="py-8 px-2 flex flex-col h-[calc(100vh-100px)]">

      <!-- Header -->
      <div class="flex items-center justify-between mb-6">
        <div>
          <h1 class="text-3xl font-bold text-white flex items-center gap-3">
            <span class="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl p-2 shadow-lg shadow-indigo-500/30">
              <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                      d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
              </svg>
            </span>
            AI Invoice Assistant
          </h1>
          <p class="text-indigo-300/70 mt-1 ml-14">Describe the invoice you want in plain English — I'll build it.</p>
        </div>
        <button *ngIf="bubbles.length > 0"
                (click)="resetConversation()"
                class="text-white/60 hover:text-white text-sm px-4 py-2 rounded-xl border border-white/10 hover:border-white/20 transition-all">
          New chat
        </button>
      </div>

      <!-- Chat area -->
      <div #scrollAnchor class="flex-1 overflow-y-auto bg-white rounded-2xl shadow-xl border border-gray-100 p-6 space-y-4 mb-4">

        <!-- Empty state -->
        <div *ngIf="bubbles.length === 0" class="h-full flex flex-col items-center justify-center text-center">
          <div class="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-2xl p-8 max-w-xl w-full border border-indigo-100">
            <div class="text-4xl mb-3">🪄</div>
            <h3 class="text-lg font-bold text-gray-900 mb-2">Try one of these</h3>
            <p class="text-sm text-gray-600 mb-5">Click a sample or type your own instruction below.</p>
            <div class="space-y-2">
              <button *ngFor="let sample of samplePrompts"
                      (click)="sendMessage(sample)"
                      class="w-full text-left px-4 py-3 rounded-xl bg-white hover:bg-indigo-50 border border-gray-200 hover:border-indigo-300 text-sm text-gray-700 transition-all shadow-sm">
                {{ sample }}
              </button>
            </div>
          </div>
        </div>

        <!-- Messages -->
        <div *ngFor="let b of bubbles; let i = index" class="flex" [class.justify-end]="b.role === 'user'">
          <div class="max-w-[85%]">

            <!-- Role label -->
            <div class="text-xs font-semibold uppercase tracking-wider mb-1"
                 [class.text-indigo-600]="b.role === 'assistant'"
                 [class.text-gray-500]="b.role === 'user'">
              {{ b.role === 'user' ? 'You' : 'Assistant' }}
            </div>

            <!-- Text bubble -->
            <div class="rounded-2xl px-4 py-3 whitespace-pre-wrap break-words shadow-sm"
                 [class.bg-indigo-600]="b.role === 'user'"
                 [class.text-white]="b.role === 'user'"
                 [class.bg-gray-50]="b.role !== 'user'"
                 [class.text-gray-800]="b.role !== 'user'"
                 [class.border]="b.role !== 'user'"
                 [class.border-gray-200]="b.role !== 'user'">
              <span *ngIf="!b.pending">{{ b.content }}</span>
              <span *ngIf="b.pending" class="flex items-center gap-2 text-gray-500">
                <span class="inline-block w-2 h-2 bg-indigo-500 rounded-full animate-pulse"></span>
                <span class="inline-block w-2 h-2 bg-indigo-500 rounded-full animate-pulse" style="animation-delay: 0.15s"></span>
                <span class="inline-block w-2 h-2 bg-indigo-500 rounded-full animate-pulse" style="animation-delay: 0.3s"></span>
                Thinking…
              </span>
            </div>

            <!-- Preview card -->
            <div *ngIf="b.preview" class="mt-3 bg-white rounded-2xl border-2 border-indigo-200 shadow-lg overflow-hidden">
              <div class="bg-gradient-to-r from-indigo-600 to-purple-600 px-5 py-3 text-white">
                <div class="flex items-center justify-between">
                  <span class="font-bold">Invoice Preview</span>
                  <span class="text-xs opacity-80">{{ b.preview.invoiceDate | date:'mediumDate' }}</span>
                </div>
              </div>

              <div class="px-5 py-4">
                <div class="grid grid-cols-2 gap-4 text-sm mb-4">
                  <div>
                    <div class="text-gray-500 text-xs uppercase tracking-wider">From</div>
                    <div class="font-semibold text-gray-900">{{ b.preview.companyName }}</div>
                  </div>
                  <div>
                    <div class="text-gray-500 text-xs uppercase tracking-wider">To</div>
                    <div class="font-semibold text-gray-900">{{ b.preview.customerName }}</div>
                  </div>
                </div>

                <table class="w-full text-sm border-t border-gray-200">
                  <thead class="text-gray-500 text-xs uppercase tracking-wider">
                    <tr>
                      <th class="text-left py-2">Item</th>
                      <th class="text-right py-2">Qty</th>
                      <th class="text-right py-2">Rate</th>
                      <th class="text-right py-2">Amount</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-gray-100">
                    <tr *ngFor="let item of b.preview.items">
                      <td class="py-2 text-gray-800">{{ item.description }}</td>
                      <td class="py-2 text-right text-gray-700">{{ item.qty }}</td>
                      <td class="py-2 text-right text-gray-700">₹{{ item.rate | number:'1.2-2' }}</td>
                      <td class="py-2 text-right text-gray-900 font-medium">₹{{ item.amount | number:'1.2-2' }}</td>
                    </tr>
                  </tbody>
                </table>

                <div class="border-t border-gray-200 mt-3 pt-3 space-y-1 text-sm">
                  <div class="flex justify-between text-gray-600">
                    <span>Subtotal</span>
                    <span>₹{{ b.preview.subTotal | number:'1.2-2' }}</span>
                  </div>
                  <div *ngIf="b.preview.cgstAmount > 0" class="flex justify-between text-gray-600">
                    <span>CGST ({{ b.preview.cgstRate }}%)</span>
                    <span>₹{{ b.preview.cgstAmount | number:'1.2-2' }}</span>
                  </div>
                  <div *ngIf="b.preview.sgstAmount > 0" class="flex justify-between text-gray-600">
                    <span>SGST ({{ b.preview.sgstRate }}%)</span>
                    <span>₹{{ b.preview.sgstAmount | number:'1.2-2' }}</span>
                  </div>
                  <div *ngIf="b.preview.igstAmount > 0" class="flex justify-between text-gray-600">
                    <span>IGST ({{ b.preview.igstRate }}%)</span>
                    <span>₹{{ b.preview.igstAmount | number:'1.2-2' }}</span>
                  </div>
                  <div class="flex justify-between text-gray-900 font-bold text-lg pt-2 border-t border-gray-200">
                    <span>Grand Total</span>
                    <span>₹{{ b.preview.grandTotal | number:'1.2-2' }}</span>
                  </div>
                </div>

                <div class="mt-5 flex gap-3">
                  <button (click)="confirmCreate(b.preview)"
                          [disabled]="creating"
                          class="flex-1 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-semibold py-3 rounded-xl shadow-lg shadow-green-500/30 disabled:opacity-60 disabled:cursor-not-allowed transition-all">
                    <span *ngIf="!creating">✓ Create Invoice</span>
                    <span *ngIf="creating">Creating…</span>
                  </button>
                  <button (click)="discardPreview(i)"
                          [disabled]="creating"
                          class="px-5 py-3 rounded-xl border border-gray-300 text-gray-600 hover:bg-gray-50 disabled:opacity-60 transition-all">
                    Discard
                  </button>
                </div>
              </div>
            </div>

          </div>
        </div>

        <div *ngIf="errorMessage" class="rounded-xl bg-red-50 border border-red-200 text-red-700 px-4 py-3 text-sm">
          {{ errorMessage }}
        </div>
      </div>

      <!-- Composer -->
      <form (ngSubmit)="onSubmit()" class="bg-white rounded-2xl shadow-xl border border-gray-100 p-3 flex gap-3 items-end">
        <textarea
          [(ngModel)]="inputText"
          name="message"
          rows="2"
          [disabled]="loading"
          (keydown.enter)="onEnterKey($event)"
          placeholder="Describe the invoice… e.g. Create invoice for Shivam Traders to Rajesh in Delhi, 2 MacBook Airs at 95000"
          class="flex-1 resize-none border-0 focus:ring-0 focus:outline-none text-gray-800 placeholder-gray-400 px-3 py-2 bg-transparent"></textarea>
        <button type="submit"
                [disabled]="loading || !inputText.trim()"
                class="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-semibold px-6 py-3 rounded-xl shadow-lg shadow-indigo-500/30 disabled:opacity-50 disabled:cursor-not-allowed transition-all">
          Send
        </button>
      </form>
    </div>
  `
})
export class AgentChatComponent implements AfterViewChecked {
  @ViewChild('scrollAnchor') scrollAnchor!: ElementRef<HTMLDivElement>;

  bubbles: ChatBubble[] = [];
  inputText = '';
  loading = false;
  creating = false;
  errorMessage = '';

  samplePrompts = [
    'Create an invoice for 1 MacBook Air at ₹95000, dated today',
    'Invoice Apple India to Mukesh, 2 iPhones at 75000 each and 1 keyboard at 8000',
    'Bill Shivam Traders customer, 1 AC service at ₹2500'
  ];

  private shouldScroll = false;

  constructor(
    private agent: AgentService,
    private api: ApiService,
    private router: Router
  ) {}

  ngAfterViewChecked(): void {
    if (this.shouldScroll && this.scrollAnchor) {
      const el = this.scrollAnchor.nativeElement;
      el.scrollTop = el.scrollHeight;
      this.shouldScroll = false;
    }
  }

  onEnterKey(event: Event): void {
    const keyEvent = event as KeyboardEvent;
    if (!keyEvent.shiftKey) {
      keyEvent.preventDefault();
      this.onSubmit();
    }
  }

  onSubmit(): void {
    const text = this.inputText.trim();
    if (!text || this.loading) return;
    this.sendMessage(text);
  }

  sendMessage(text: string): void {
    this.errorMessage = '';
    this.inputText = '';
    this.bubbles.push({ role: 'user', content: text });
    const thinking: ChatBubble = { role: 'assistant', content: '', pending: true };
    this.bubbles.push(thinking);
    this.shouldScroll = true;
    this.loading = true;

    const history: AgentMessage[] = this.bubbles
      .filter(b => !b.pending)
      .map(b => ({ role: b.role, content: b.content }));

    const request: AgentChatRequest = { messages: history };

    this.agent.chat(request).subscribe({
      next: (res) => {
        const idx = this.bubbles.indexOf(thinking);
        if (idx >= 0) {
          this.bubbles[idx] = {
            role: 'assistant',
            content: res.reply || '(no reply)',
            preview: res.invoicePreview
          };
        }
        this.loading = false;
        this.shouldScroll = true;
      },
      error: (err) => {
        const idx = this.bubbles.indexOf(thinking);
        if (idx >= 0) {
          this.bubbles.splice(idx, 1);
        }
        this.errorMessage = err?.error?.error || err?.message || 'The assistant failed to respond. Please try again.';
        this.loading = false;
        this.shouldScroll = true;
      }
    });
  }

  confirmCreate(preview: AgentInvoicePreview): void {
    if (this.creating) return;
    this.creating = true;
    this.errorMessage = '';

    this.api.createInvoice(preview.createRequest).subscribe({
      next: (invoice) => {
        this.creating = false;
        this.router.navigate(['/invoices', invoice.id]);
      },
      error: (err) => {
        this.creating = false;
        this.errorMessage = err?.error?.error || err?.message || 'Failed to create the invoice.';
      }
    });
  }

  discardPreview(bubbleIndex: number): void {
    if (this.bubbles[bubbleIndex]) {
      this.bubbles[bubbleIndex] = {
        ...this.bubbles[bubbleIndex],
        preview: null
      };
    }
  }

  resetConversation(): void {
    this.bubbles = [];
    this.errorMessage = '';
    this.inputText = '';
  }
}
