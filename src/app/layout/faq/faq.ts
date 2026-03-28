import { Component } from '@angular/core';
import { Observable } from 'rxjs';
import { IFAQ } from '../../core/models/faq.model';
import { FaqService } from '../../core/services/faq.service';
import { AsyncPipe, CommonModule } from '@angular/common';

@Component({
  selector: 'app-faq-user',
  imports: [AsyncPipe],
  templateUrl: 'faq.html',
  styleUrls: ['faq.css']
})
export class Faq {

  faqs$!: Observable<IFAQ[]>;
  
  activeIndex: number | null = null;

  constructor(private _faqService: FaqService) {
    this.faqs$ = this._faqService.getAll();
  }

  toggle(index: number) {
    this.activeIndex = this.activeIndex === index ? null : index;
  }
}
