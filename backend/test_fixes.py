import os
import sys
from unittest.mock import MagicMock

# Mock Supabase
sys.modules['supabase'] = MagicMock()
from generator import get_next_smtp

def test_smtp_selection():
    mock_supabase = MagicMock()
    # Mock data with one account over limit and one under
    mock_supabase.table().select().eq().eq().execute.return_value.data = [
        {'id': 1, 'email': 'over@test.com', 'sent_today': 100, 'daily_limit': 100, 'is_active': True},
        {'id': 2, 'email': 'under@test.com', 'sent_today': 50, 'daily_limit': 100, 'is_active': True}
    ]
    
    # Overwrite the global supabase client in generator
    import generator
    generator.supabase = mock_supabase
    
    result = get_next_smtp('user123', 'auto', None)
    print(f"Selected SMTP: {result['email'] if result else 'None'}")
    assert result['id'] == 2
    print("SMTP Selection Test Passed!")

if __name__ == "__main__":
    try:
        test_smtp_selection()
    except Exception as e:
        print(f"Test failed: {e}")
