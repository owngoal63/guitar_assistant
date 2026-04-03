from django.views.generic import TemplateView


class IndexView(TemplateView):
    template_name = 'core/index.html'


class FretboardView(TemplateView):
    template_name = 'core/fretboard.html'


class ChordInversionsView(TemplateView):
    template_name = 'core/chord_inversions.html'
