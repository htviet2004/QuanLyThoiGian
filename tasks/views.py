from django.shortcuts import render, redirect, get_object_or_404
from django.http import JsonResponse, HttpResponseBadRequest, HttpResponse
from django.views.decorators.http import require_POST
from .models import Task
from .forms import TaskForm
from django.utils import timezone
import csv
from datetime import datetime, timedelta

def task_list(request):
    tasks = Task.objects.all()
    if request.GET.get('export') == 'csv':
        response = HttpResponse(content_type='text/csv')
        response['Content-Disposition'] = 'attachment; filename="tasks.csv"'
        writer = csv.writer(response)
        writer.writerow(['Title', 'Completed', 'Created At', 'Completed At'])
        for t in tasks:
            writer.writerow([t.title, 'Yes' if t.is_completed else 'No', t.created_at, t.completed_at or ''])
        return response
    return render(request, 'tasks/task_list.html', {'tasks': tasks})

def task_create(request):
    if request.method == 'POST':
        form = TaskForm(request.POST)
        if form.is_valid():
            form.save()
            return redirect('tasks:list')
    else:
        form = TaskForm()
    return render(request, 'tasks/task_form.html', {'form': form, 'mode': 'create'})

def task_update(request, pk):
    task = get_object_or_404(Task, pk=pk)
    if request.method == 'POST':
        form = TaskForm(request.POST, instance=task)
        if form.is_valid():
            form.save()
            return redirect('tasks:list')
    else:
        form = TaskForm(instance=task)
    return render(request, 'tasks/task_form.html', {'form': form, 'mode': 'update', 'task': task})

@require_POST
def task_delete(request, pk):
    task = get_object_or_404(Task, pk=pk)
    task.delete()
    if request.headers.get('x-requested-with') == 'XMLHttpRequest':
        return JsonResponse({'ok': True})
    return redirect('tasks:list')

@require_POST
def task_toggle(request, pk):
    if request.headers.get('x-requested-with') != 'XMLHttpRequest':
        return HttpResponseBadRequest('AJAX required')
    task = get_object_or_404(Task, pk=pk)
    task.is_completed = not task.is_completed
    task.completed_at = timezone.now() if task.is_completed else None
    task.save()
    return JsonResponse({'ok': True, 'is_completed': task.is_completed})

def weekly_stats(request):
    today = timezone.localdate()
    labels = []
    completed = []
    totals = []
    for i in range(6, -1, -1):
        day = today - timedelta(days=i)
        labels.append(day.strftime('%m/%d'))
        start = timezone.make_aware(datetime.combine(day, datetime.min.time()))
        end = timezone.make_aware(datetime.combine(day, datetime.max.time()))
        comp = Task.objects.filter(completed_at__gte=start, completed_at__lte=end).count()
        total = Task.objects.filter(created_at__lte=end).count()
        completed.append(comp)
        totals.append(total)
    return JsonResponse({'labels': labels, 'completed': completed, 'totals': totals})

def pomodoro_page(request):
    return render(request, 'tasks/pomodoro.html')

def reminders_page(request):
    return render(request, 'tasks/reminders.html')

def progress_page(request):
    return render(request, 'tasks/progress.html')

def reward_page(request):
    return render(request, 'tasks/reward.html')