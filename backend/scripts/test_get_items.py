# Manual check that prints the menu of restaurant 1 from the real database.
# Uses the real services, so run it by hand only.
# Standard library imports
import os
import sys

# Make the backend folder importable when run as a script
project_root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, project_root)

# Project imports
from database.supabase_function import SupabaseFunction
from database.supabase_client import SupabaseClient

if __name__ == "__main__":
    SUPABASE_CLIENT_ANON = SupabaseClient.get_supabase_anon()
    print(SupabaseFunction.get_items(SUPABASE_CLIENT_ANON,1))