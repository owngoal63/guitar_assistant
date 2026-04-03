from django.urls import path
from . import views

app_name = 'core'

urlpatterns = [
    path('', views.IndexView.as_view(), name='index'),
    path('fretboard/', views.FretboardView.as_view(), name='fretboard'),
    path('chords/', views.ChordInversionsView.as_view(), name='chord_inversions'),
]
