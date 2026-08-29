from .models import Notification


def create_notification(user, type_, message):
    return Notification.objects.create(user=user, type=type_, message=message)
