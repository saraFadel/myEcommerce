import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ICategory, ICategoriesRes } from '../../core/models/category.model';
import { CategoryServive } from '../../core/services/category.servive';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-category-admin',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: 'categories-admin.html'
})
export class CategoriesAdmin implements OnInit {
  categoryForm!: FormGroup;
  categories: ICategory[] = [];
  isEditing = false;
  currentId: string | null = null;
  isModalOpen = false;

  constructor(
    private fb: FormBuilder,
    private _categoryService: CategoryServive,
    private _cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.initForm();
    this.loadCategories();
  }

  initForm(): void {
    this.categoryForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(3)]],
      slug: ['', [Validators.required]],
      parentId: [null]
    });

    this.categoryForm.get('name')?.valueChanges.subscribe(() => this.updateSlug());
    this.categoryForm.get('parentId')?.valueChanges.subscribe(() => this.updateSlug());
  }

  private updateSlug(): void {
    if (this.isEditing) return;

    const name = this.categoryForm.get('name')?.value || '';
    const parentId = this.categoryForm.get('parentId')?.value;

    let combinedText = name;

    // If a parent is selected, prefix the name with the parent's name
    if (parentId && name) {
      const parentObject = this.categories.find(c => c._id === parentId);
      if (parentObject) {
        combinedText = `${parentObject.name}-${name}`;
      }
    }

    const generatedSlug = this.slugify(combinedText);
    this.categoryForm.get('slug')?.setValue(generatedSlug, { emitEvent: false });
  }

  loadCategories(): void {
    this._categoryService.getAllCategories().subscribe({
      next: (res: ICategoriesRes) => {
        this.categories = res.data;
        this._cdr.detectChanges();
      },
      error: (err) => console.error("Error loading categories", err)
    });
  }

  onEdit(cat: ICategory): void {
    this.isEditing = true;
    this.currentId = cat._id;
    
    this.openModal();
    
    this.categoryForm.patchValue({
      name: cat.name,
      slug: cat.slug,
      parentId: cat.parentId
    });
  }

  onSubmit(): void {
    if (this.categoryForm.invalid) {
      console.warn("Form is invalid:", this.categoryForm.value);
      return;
    }

    const payload = this.categoryForm.value;
    const request = (this.isEditing && this.currentId)
      ? this._categoryService.updateCategory(this.currentId, payload)
      : this._categoryService.createCategory(payload);

    request.subscribe({
      next: () => {
        this.loadCategories();
        this.closeModal();
      },
      error: (err) => console.error("Submission failed:", err)
    });
  }

  onDelete(id: string): void {
    if (confirm('Are you sure? This will hide the category and its subcategories.')) {
      this._categoryService.deleteCategory(id).subscribe(() => this.loadCategories());
    }
  }

  reset(): void {
    this.isEditing = false;
    this.currentId = null;
    this.categoryForm.reset({ parentId: null });
  }

  openModal() {
    this.isModalOpen = true;
  }

  closeModal() {
    this.isModalOpen = false;
    this.reset();
  }

  private slugify(text: string): string {
    return text
      .toString()
      .toLowerCase()
      .trim()
      .replace(/\s+/g, '-')           
      .replace(/[^\w\-]+/g, '')       
      .replace(/\-\-+/g, '-')         
      .replace(/^-+/, '')             
      .replace(/-+$/, '');            
  }
}
