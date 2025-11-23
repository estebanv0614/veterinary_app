import { Component, OnInit } from '@angular/core';
import { PrimeImportsModule } from '../../prime-imports';
import { ProductModel } from '../../models/product-model';
import { ProductService } from '../../services/product-service';
import { MessageService, ConfirmationService } from 'primeng/api';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ChangeDetectorRef } from '@angular/core';

@Component({
  selector: 'app-producto',
  imports: [PrimeImportsModule],
  templateUrl: './producto.html',
  styleUrl: './producto.css',
})
export default class Producto implements OnInit {
  product: ProductModel[] = [];
  visible: boolean = false;
  formCreate: FormGroup;
  formSubmitted = false;
  saving = false;

  selectedProduct!: ProductModel;
  isEdit = false;

  constructor(
    private messageService: MessageService,
    private fb: FormBuilder,
    private productService: ProductService,
    private router: Router,
    private confirmationService: ConfirmationService,
    private cdr: ChangeDetectorRef
  ) {
    this.formCreate = fb.group({
      productName: ['', Validators.required],
      description: ['', Validators.required],
      stock: ['', [Validators.required, Validators.min(1)]],
    });
  }

  ngOnInit(): void {
    this.findAllPruduct();

    this.productService.refresh$.subscribe(() => {
      this.findAllPruduct();
    });
  }

  findAllPruduct() {
    this.productService.listProduct().subscribe({
      next: (data) => {
        this.product = data;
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

  //crear person dialog
  showCreate() {
    this.visible = true;
  }

  onSubmit() {
    if(this.formCreate.invalid){
      this.formCreate.markAllAsTouched();
      return;
    }
    this.saving = true;
    const product: ProductModel = this.formCreate.value;
    if(this.isEdit){
      this.productService.updateProduct(this.selectedProduct.id!, product).subscribe({
        next: () => {
          this.messageService.add({
            severity: 'success',
            summary: 'Actualizado',
            detail: 'Producto actualizado correctamente',
          });
          this.visible = false;
          this.formCreate.reset();
          this.saving = false;
          this.isEdit = false;
          this.findAllPruduct();
        },
        error: () => {
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'No se pudo actualizar el producto',
          });
          this.saving = false;
        },
      });
      return;
    }
    this.productService.createProduc(product).subscribe({
      next: () => {
        this.messageService.add({
          severity: 'success',
          summary: 'Éxito',
          detail: 'Producto creado exitosamente',
        });
        this.visible = false;
        this.formCreate.reset();
        this.saving = false;
        this.findAllPruduct();
      },
      error: () => {
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'No se pudo crear el producto',
        });
        this.saving = false;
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
        this.productService.deleteProduct(id).subscribe({
          next: () => {
            this.messageService.add({
              severity: 'success',
              summary: 'Eliminado',
              detail: 'El producto fue eliminado correctamente',
            });
            this.findAllPruduct();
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

  showEdit(product: ProductModel){
    this.isEdit = true;
    this.visible = true;

    this.formCreate.patchValue({
      productName: product.productName,
      description: product.description,
      stock: product.stock
    });
    this.selectedProduct = product;
  }

  onCancel() {
    this.formCreate.reset();
    this.formSubmitted = false;
    this.formCreate.markAsPristine();
    this.formCreate.markAsUntouched();
  }

  isInvalid(controlName: string) {
    const control = this.formCreate.get(controlName);
    return control?.invalid && (control.touched || this.formSubmitted);
  }
}
