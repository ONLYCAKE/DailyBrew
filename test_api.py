import unittest
from unittest.mock import patch
from fastapi.testclient import TestClient

from api import app

client = TestClient(app)


class TestBrewBuddyApi(unittest.TestCase):
    def test_health(self):
        res = client.get("/health")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.json(), {"status": "ok", "service": "brew-buddy"})

    @patch("brewbuddy.call_llm", return_value=("Mix 1 part coffee with 8 parts water.", 110, 18))
    def test_valid_chat(self, mock_llm):
        res = client.post("/chat", json={"message": "How do I make cold brew at home?"})
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertEqual(data["answer"], "Mix 1 part coffee with 8 parts water.")
        self.assertEqual(data["input_tokens"], 110)
        self.assertEqual(data["output_tokens"], 18)
        self.assertIn("kb-002", data["retrieved_kb_ids"])
        self.assertFalse(data["llm_skipped"])
        mock_llm.assert_called_once()

    def test_empty_message_rejected(self):
        res = client.post("/chat", json={"message": "   "})
        self.assertEqual(res.status_code, 400)

    def test_missing_message_rejected(self):
        res = client.post("/chat", json={})
        self.assertEqual(res.status_code, 400)

    def test_overlong_message_rejected(self):
        res = client.post("/chat", json={"message": "a" * 1001})
        self.assertEqual(res.status_code, 400)

    @patch("brewbuddy.call_llm", side_effect=RuntimeError("Secret internal failure"))
    def test_assistant_exception_returns_safe_500(self, _mock_llm):
        res = client.post("/chat", json={"message": "How do I make cold brew?"})
        self.assertEqual(res.status_code, 500)
        self.assertNotIn("Secret internal failure", res.text)

    @patch("brewbuddy.call_llm", return_value=("Consult your doctor.", 120, 12))
    def test_medical_question_retains_kb_003(self, _mock_llm):
        res = client.post("/chat", json={"message": "Is coffee safe during pregnancy?"})
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertFalse(data["llm_skipped"])
        self.assertIn("kb-003", data["retrieved_kb_ids"])

    @patch("brewbuddy.call_llm")
    def test_order_status_shortcut_skips_llm(self, mock_llm):
        res = client.post("/chat", json={"message": "Where is my order DB10231?"})
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertTrue(data["llm_skipped"])
        self.assertEqual(data["skip_reason"], "order_status")
        self.assertEqual(data["input_tokens"], 0)
        mock_llm.assert_not_called()


if __name__ == "__main__":
    unittest.main()
