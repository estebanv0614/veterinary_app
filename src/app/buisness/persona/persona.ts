import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { PrimeImportsModule } from '../../prime-imports';
import { Person } from '../../models/person';
import { PersonService } from '../../services/personService';
import { HttpClientModule } from '@angular/common/http';
import { FormGroup, FormBuilder, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MessageService } from 'primeng/api';

@Component({
  selector: 'app-persona',
  imports: [PrimeImportsModule, HttpClientModule, FormsModule, ReactiveFormsModule],
  templateUrl: './persona.html',
  styleUrl: './persona.css',
})
export default class Persona implements OnInit {
  persons: Person[] = [];
  visible: boolean = false;

  formEdit!: FormGroup;
  selectedPerson!: Person;

  constructor(
    private personService: PersonService,
    private fb: FormBuilder,
    private cdr: ChangeDetectorRef,
    private messageService: MessageService
  ) {}

  ngOnInit(): void {
    this.loadPersons();
    this.createForm();
  }

  createForm(): void {
    this.formEdit = this.fb.group({
      name: [''],
      phone: [''],
      email: [''],
      address: [''],

      user: this.fb.group({
        id: [''],
        username: [''],
        role: [],
        status: [''],
      }),
    });
  }

  loadPersons() {
    this.personService.getPersons().subscribe({
      next: (data) => {
        console.log('📌 Datos recibidos:', data);
        this.persons = data;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('❌ Error cargando personas:', err);
      },
    });
  }

  onEditPerson(person: Person): void {
    this.selectedPerson = person;
    this.formEdit.patchValue({
      name: person.name,
      phone: person.phone,
      email: person.email,
      address: person.address,
      user: {
        id: person.user.id,
        username: person.user.username,
        role: person.user.role,
        status: person.user.status,
      },
    });

    this.visible = true;
  }
  updatePerson() {
    if (!this.selectedPerson || !this.formEdit.valid) return;

    const updatedData = {
      name: this.formEdit.value.name,
      email: this.formEdit.value.email,
      phone: this.formEdit.value.phone,
      address: this.formEdit.value.address,
      user: {
        id: this.formEdit.value.user.id,
        username: this.formEdit.value.user.username,
        role: this.formEdit.value.user.role,
        status: this.formEdit.value.user.status,
      },
    };

    this.personService.updatePerson(this.selectedPerson.id!, updatedData).subscribe({
      next: () => {
        console.log('✔ Persona actualizada correctamente');
        this.visible = false;
        this.loadPersons();
      },
      error: (err) => {
        console.error('❌ Error al actualizar:', err);
      },
    });
  }
}
