from rest_framework import permissions
from rest_framework.response import Response
from rest_framework.views import APIView
from .models import Notification
from .serializers import NotificationSerializer


class NotificationListView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        notes = Notification.objects.filter(user=request.user)
        unread = notes.filter(is_read=False).count()
        return Response({'notifications': NotificationSerializer(notes, many=True).data, 'unread_count': unread})

    def patch(self, request):
        note_id = request.data.get('id')
        if note_id:
            Notification.objects.filter(id=note_id, user=request.user).update(is_read=True)
        else:
            Notification.objects.filter(user=request.user).update(is_read=True)
        return Response({'message': 'Updated.'})
