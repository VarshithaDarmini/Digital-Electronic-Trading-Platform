from rest_framework.views import exception_handler
from rest_framework.response import Response
from rest_framework import status


def friendly_exception_handler(exc, context):
    """Ensure API errors never leak Python/Django stack traces to the client."""
    response = exception_handler(exc, context)
    if response is not None:
        detail = response.data
        message = "Something went wrong. Please try again."
        if isinstance(detail, dict):
            if 'detail' in detail:
                message = str(detail['detail'])
            else:
                first_key = next(iter(detail))
                val = detail[first_key]
                if isinstance(val, list) and val:
                    message = f"{first_key}: {val[0]}"
                else:
                    message = f"{first_key}: {val}"
        elif isinstance(detail, list) and detail:
            message = str(detail[0])
        response.data = {"error": message, "status_code": response.status_code}
        return response

    # Unhandled exception -> generic friendly 500, never expose the traceback
    return Response(
        {"error": "Internal server error. Please try again later.", "status_code": 500},
        status=status.HTTP_500_INTERNAL_SERVER_ERROR,
    )
