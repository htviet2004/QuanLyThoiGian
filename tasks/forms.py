from django import forms
from .models import Task

class TaskForm(forms.ModelForm):
    class Meta:
        model = Task
        fields = ['title', 'estimated_minutes', 'description', 'is_completed']
        widgets = {
            'title': forms.TextInput(attrs={'class': 'input', 'placeholder': 'Nhập công việc mới...'}),
            'estimated_minutes': forms.NumberInput(attrs={'class': 'input', 'min': 1, 'step': 1}),
            'description': forms.Textarea(attrs={'class': 'textarea', 'rows': 3, 'placeholder': 'Ghi chú (tuỳ chọn)'}),
            'is_completed': forms.HiddenInput(),
        }
        labels = {
            'title': 'Tên công việc',
            'estimated_minutes': 'Thời gian dự kiến (phút)',
        }

    def clean_estimated_minutes(self):
        v = self.cleaned_data.get('estimated_minutes') or 25
        if v < 1:
            raise forms.ValidationError('Số phút phải >= 1')
        return v