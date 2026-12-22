from django.http import HttpResponse


def home_health(request):
    """Temporary Stage 1 response confirming Django setup works."""
    return HttpResponse(
        "Bottle Hub — Stage 1 Django configuration is working. Ready for Stage 2 (Models)."
    )
