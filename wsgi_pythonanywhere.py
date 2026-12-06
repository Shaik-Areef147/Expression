# PythonAnywhere WSGI file – paste the contents into the WSGI config file of your web app
# (Web tab -> "WSGI configuration file"). Change the path to where you uploaded the project.
import sys
path = "/home/YOUR_USERNAME/bindu_show"
if path not in sys.path:
    sys.path.insert(0, path)
from app import app as application  # noqa
