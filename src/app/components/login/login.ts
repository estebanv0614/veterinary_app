import { Component, OnInit } from '@angular/core';
import { PrimeImportsModule } from '../../prime-imports';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth-service';
import { Router, ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-login',
  imports: [PrimeImportsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login implements OnInit {
  exampleForm: FormGroup;
  formSubmitted = false;
  visible: boolean = false;

  loading = false;
  error: string | null = null;
  returnUrl: string = '/dashboard';

  constructor(
    private fb: FormBuilder,
    private messageService: MessageService,
    private auth: AuthService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.exampleForm = fb.group({
      username: ['', Validators.required],
      password: ['',[Validators.required, Validators.minLength(6), Validators.pattern(/^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d@$!%*?&]{6,}$/),],],
    });
  }

  ngOnInit(): void {
    const url = this.route.snapshot.queryParamMap.get('returnUrl');
    if (url) {
      this.returnUrl = url;
    }

    console.log('➡️ returnUrl recibido:', this.returnUrl);
  }

  onSubmit() {
    this.formSubmitted = true;
    this.error = null;
    if (this.exampleForm.invalid) {
      this.exampleForm.markAllAsTouched();
      return;
    }
    const payload = this.exampleForm.value;
    this.loading = true;
    this.auth.login(payload).subscribe({
      next: () => {
        this.loading = false;
        this.messageService.add({
          severity: 'success',
          summary: 'Login Exitoso',
          detail: 'Bienvenido',
          life: 3000,
        });
        console.log('➡️ Navegando a:', this.returnUrl);
        this.router.navigateByUrl(this.returnUrl);
      },
      error: (err) => {
        this.loading = false;
        if (err.status === 0) this.error = 'No hay conexión con el servidor.';
        else if (err.status === 401) this.error = 'Usuario o contraseña incorrectos.';
        else this.error = 'Error inesperado.';

        this.messageService.add({
          severity: 'error',
          summary: 'Login fallido',
          detail: this.error!,
          life: 3000,
        });
      },
    });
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
