import { Component, inject } from '@angular/core';
import { PrimeImportsModule } from '../../prime-imports';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { RouterLink } from '@angular/router';
import { UserService } from '../../services/userService';
import { Person } from '../../models/person';
import { Role } from '../../models/user';
import { Router } from '@angular/router';
@Component({
  selector: 'app-sign-in',
  imports: [PrimeImportsModule, RouterLink],
  templateUrl: './sign-in.html',
  styleUrl: './sign-in.css',
})
export class SignIn {
  exampleForm: FormGroup;
  formSubmitted = false;
  visible: boolean = false;

  constructor(
    private fb: FormBuilder,
    private messageService: MessageService,
    private userService: UserService,
    private router: Router
  ) {
    this.exampleForm = fb.group({
      name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', [Validators.required]],
      address: ['', [Validators.required]],
      username: ['', [Validators.required]],
      password: ['',[Validators.required, Validators.minLength(6), Validators.pattern(/^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d@$!%*?&]{6,}$/),],],
    });
  }

  onSubmit() {
    this.formSubmitted = true;
    if (this.exampleForm.valid) {
      const payload: Person = {
        name: this.exampleForm.value.name,
        email: this.exampleForm.value.email,
        phone: this.exampleForm.value.phone,
        address: this.exampleForm.value.address,
        user: {
          username: this.exampleForm.value.username,
          password: this.exampleForm.value.password,
          role: Role.CLIENT,
          status: true,
          createdAt: new Date(),
          updateAt: new Date(),
        },
      };

      this.userService.savePerson(payload).subscribe({
        next: (res) => {
          localStorage.setItem('auth', 'true');
          this.messageService.add({
            severity: 'success',
            summary: 'Success',
            detail: 'Form Submitted',
            life: 3000,
          });

          this.router.navigate(['/dashboard']);
          this.exampleForm.reset();
          this.formSubmitted = false;
        },
        error: (err) => {
          console.error('Error saving person', err);
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Could not save person',
          });
        },
      });
    } else {
      this.exampleForm.markAllAsTouched();
    }
  }

  onCancel() {
    this.exampleForm.reset();
    this.formSubmitted = false;
    this.exampleForm.markAsPristine();
    this.exampleForm.markAsUntouched();
  }

  isInvalid(controlName: string) {
    const control = this.exampleForm.get(controlName);
    return control?.invalid && (control.touched || this.formSubmitted);
  }
}
