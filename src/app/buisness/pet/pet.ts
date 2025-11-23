import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { PrimeImportsModule } from '../../prime-imports';
import { MessageService, ConfirmationService } from 'primeng/api';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { PetService } from '../../services/pet-service';
import { PetModul } from '../../models/pet-modul';
import { Router } from '@angular/router';
import { Person } from '../../models/person';
import { PersonService } from '../../services/personService';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'app-pet',
  imports: [PrimeImportsModule],
  templateUrl: './pet.html',
  styleUrl: './pet.css',
})
export default class Pet implements OnInit {
  pet: PetModul[] = [];
  visible: boolean = false;
  formCreate: FormGroup;
  formSubmitted = false;
  saving = false;
  selectedPet!: PetModul;
  isEdit = false;

  persons: Person[] = [];
  filteredPersons: Person[] = [];
  selectedPerson: Person | null = null;

  constructor(
    private messageService: MessageService,
    private fb: FormBuilder,
    private petService: PetService,
    private personService: PersonService,
    private router: Router,
    private confirmationService: ConfirmationService,
    private cdr: ChangeDetectorRef
  ) {
    this.formCreate = fb.group({
      name: ['', Validators.required],
      age: ['', Validators.required],
      race: ['', Validators.required],
      specie: ['', Validators.required],
      person: ['', Validators.required],
    });
  }

  ngOnInit(): void {
    this.findAllPet();

    this.personService.getPersons().subscribe((data) => {
      this.persons = data;
      this.cdr.detectChanges();
    });

    this.petService.refresh$.subscribe(() => {
      this.findAllPet();
    });
  }

  findAllPet() {
    this.petService.listPet().subscribe({
      next: (data) => {
        this.pet = data;
        this.cdr.detectChanges();
      },
      error: () => {
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'No se pudieron cargar los productos.',
          life: 3000,
        });
      },
    });
  }

  //crear pet dialog
  showCreate() {
    this.visible = true;
    this.selectedPerson = null;
    this.isEdit = false;
    this.formCreate.reset();
    this.formSubmitted = false;
  }

  // funcion update
  editPet(pet: PetModul) {
    this.isEdit = true;
    this.selectedPet = pet;
    this.visible = true;
    this.formCreate.patchValue({
      name: pet.name,
      age: pet.age,
      race: pet.race,
      specie: pet.specie,
      person: pet.personId,
    });
    this.formSubmitted = false;
  }

  onSubmit() {
    this.formSubmitted = true;
    if (this.formCreate.invalid) {
      this.formCreate.markAllAsTouched();
      return;
    }
    this.saving = true;
    const personValue = this.formCreate.get('person')?.value;
    const personId = typeof personValue === 'object' ? personValue.id : personValue;
    const pet: PetModul = {
      id: this.isEdit ? this.selectedPet.id : undefined,
      name: this.formCreate.value.name,
      age: this.formCreate.value.age,
      race: this.formCreate.value.race,
      specie: this.formCreate.value.specie,
      personId: personId,
    };
    const request$ = this.isEdit
      ? this.petService.updatePet(this.selectedPet.id!, pet)
      : this.petService.createPet(pet);
    request$.pipe(finalize(() => (this.saving = false))).subscribe({
      next: () => {
        this.messageService.add({
          severity: 'success',
          summary: 'Éxito',
          detail: this.isEdit
            ? 'Mascota actualizada correctamente'
            : 'Mascota creada correctamente',
        });
        this.visible = false;
        this.formCreate.reset();
        this.formSubmitted = false;
        this.findAllPet();
      },
      error: () => {
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Ocurrió un error en el proceso',
        });
      },
    });
  }

  onDelete(id: number) {
    this.confirmationService.confirm({
      message: '¿Seguro que deseas eliminar este producto?',
      header: 'Confirmación',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Sí',
      rejectLabel: 'No',

      acceptButtonStyleClass: 'p-button-success',
      rejectButtonStyleClass: 'p-button-danger',

      accept: () => {
        this.petService.deletePet(id).subscribe({
          next: () => {
            this.messageService.add({
              severity: 'success',
              summary: 'Eliminado',
              detail: 'El producto fue eliminado correctamente',
            });
            this.findAllPet();
            this.cdr.detectChanges();
          },
          error: () => {
            this.messageService.add({
              severity: 'error',
              summary: 'Error',
              detail: 'No se pudo eliminar el producto',
            });
          },
        });
      },
    });
  }

  onCancel() {
    this.formCreate.reset();
    this.formSubmitted = false;
    this.formCreate.markAsPristine();
    this.formCreate.markAsUntouched();
    this.saving = false;
  }

  isInvalid(controlName: string) {
    const control = this.formCreate.get(controlName);
    return control?.invalid && (control.touched || this.formSubmitted);
  }
}
