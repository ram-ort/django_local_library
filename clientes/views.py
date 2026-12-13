from django.shortcuts import render, get_object_or_404, redirect
from .models import Cliente
from .forms import ClienteForm
from rest_framework import viewsets
from .serializers import ClienteSerializer


def inicio(request):
    return render(request, 'clientes/inicio.html')


def listar_clientes(request):
    clientes = Cliente.objects.all()
    return render(request, 'clientes/listar.html', {
        'clientes': clientes
    })


def nuevo_cliente(request):
    if request.method == 'POST':
        formulario = ClienteForm(request.POST)
        if formulario.is_valid():
            formulario.save()
            return redirect('listar_clientes')
    else:
        formulario = ClienteForm()

    return render(request, 'clientes/formulario.html', {
        'formulario': formulario,
        'titulo': 'Registrar cliente'
    })


def editar_cliente(request, id):
    cliente = get_object_or_404(Cliente, id=id)

    if request.method == 'POST':
        formulario = ClienteForm(request.POST, instance=cliente)
        if formulario.is_valid():
            formulario.save()
            return redirect('listar_clientes')
    else:
        formulario = ClienteForm(instance=cliente)

    return render(request, 'clientes/formulario.html', {
        'formulario': formulario,
        'titulo': 'Editar cliente'
    })


def eliminar_cliente(request, id):
    cliente = get_object_or_404(Cliente, id=id)

    if request.method == 'POST':
        cliente.delete()
        return redirect('listar_clientes')

    return render(request, 'clientes/confirmar_eliminar.html', {
        'cliente': cliente
    })

class ClienteViewSet(viewsets.ModelViewSet):
    queryset = Cliente.objects.all()
    serializer_class = ClienteSerializer

