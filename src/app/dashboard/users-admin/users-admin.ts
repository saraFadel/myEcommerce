import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { combineLatest, map, Observable, startWith } from 'rxjs';
import { UserService } from '../../core/services/user.service';
import { IUserData } from '../../core/models/user.model';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-users-admin',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule, FormsModule],
  templateUrl: './users-admin.html',
})
export class UsersAdmin implements OnInit {
  users$!: Observable<IUserData[]>;
  filteredUsers$!: Observable<IUserData[]>;
  selectedUser: IUserData | null = null;
  filterControl = new FormControl('all', { nonNullable: true });

  constructor(private _userService: UserService, private _cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers() {
    this.users$ = this._userService.getAllUsers().pipe(map(res => res.data));

    this.filteredUsers$ = combineLatest([
      this.users$,
      this.filterControl.valueChanges.pipe(startWith('all'))
    ]).pipe(
      map(([users, filter]) => {
        if (filter === 'active') return users.filter(u => !u.isDeleted);
        if (filter === 'inactive') return users.filter(u => u.isDeleted);
        return users; // Default: show 'all'
      })
    );
  }

  onRestore(id: string) {
  this._userService.adminUpdateUser(id, { isDeleted: false }).subscribe({
    next: () => {
      this.loadUsers();
      this._cdr.detectChanges(); 
    },
    error: (err) => alert(err)
  });
}


  onDelete(id: string) {
    if (confirm('Disable this user?')) {
      this._userService.softDeleteUser(id).subscribe(() => this.loadUsers());
    }
  }

  openEditModal(user: IUserData) {
  this.selectedUser = { ...user }; // Use a spread to avoid direct binding while editing
}

onUpdateUser(id: string, updatedData: Partial<IUserData>) {
  this._userService.adminUpdateUser(id, updatedData).subscribe({
    next: () => {
      this.selectedUser = null; // Close modal
      this.loadUsers(); // Refresh list
      this._cdr.detectChanges();
    },
    error: (err) => alert(err.error?.message || 'Update failed')
  });
}
}
