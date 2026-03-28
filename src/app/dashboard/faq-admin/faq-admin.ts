import { Component } from '@angular/core';
import { IFAQ } from '../../core/models/faq.model';
import { FaqService } from '../../core/services/faq.service';
import { Observable } from 'rxjs';
import { AsyncPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-faq-admin',
  imports: [AsyncPipe, FormsModule],
  templateUrl: './faq-admin.html',
  styleUrl: './faq-admin.css',
})
export class FaqAdmin {
  faqs$!: Observable<IFAQ[]>;
  
  showModal = false;
  isEditing = false;
  
  currentFaq: Partial<IFAQ> = { question: '', answer: '', category: 'General' };

  constructor(private _faqService: FaqService) {}

  ngOnInit(): void {
    this.faqs$ = this._faqService.faqs$;
    this._faqService.refreshList(); // Initial Load
  }

  openCreateModal() {
    this.isEditing = false;
    this.currentFaq = { question: '', answer: '', category: 'General' };
    this.showModal = true;
  }

  onEdit(faq: IFAQ) {
    this.isEditing = true;
    this.currentFaq = { ...faq };
    this.showModal = true;
  }

  closeModal() {
    this.showModal = false;
  }

  onSave() {
    const action = this.isEditing && this.currentFaq._id
      ? this._faqService.update(this.currentFaq._id, this.currentFaq)
      : this._faqService.create(this.currentFaq);

    action.subscribe({
      next: () => {
        this._faqService.refreshList();
        this.closeModal();
      },
      error: (err) => console.error('Save failed:', err)
    });
  }

  onDelete(id: string) {
    if (confirm('Are you sure you want to delete this FAQ?')) {
      this._faqService.delete(id).subscribe({
        next: () => this._faqService.refreshList(),
        error: (err) => console.error('Delete failed:', err)
      });
    }
}

}
