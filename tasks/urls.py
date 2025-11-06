from django.urls import path
from . import views

app_name = 'tasks'

urlpatterns = [
    path('', views.task_list, name='list'),
    path('create/', views.task_create, name='create'),
    path('<int:pk>/edit/', views.task_update, name='update'),
    path('<int:pk>/delete/', views.task_delete, name='delete'),
    path('<int:pk>/toggle/', views.task_toggle, name='toggle'),
    path('stats/weekly/', views.weekly_stats, name='weekly_stats'),
    path('pomodoro/', views.pomodoro_page, name='pomodoro'),
    path('reminders/', views.reminders_page, name='reminders'),
    path('progress/', views.progress_page, name='progress'),
    path('reward/', views.reward_page, name='reward'),
]