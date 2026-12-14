import unittest
from unittest.mock import patch

import brewbuddy
from retrieval import retrieve


class TestRetrieval(unittest.TestCase):
    def test_cold_brew_recipe_retrieves_kb_002(self):
        ids = [e["id"] for e in retrieve("How do I make cold brew at home?")]
        self.assertIn("kb-002", ids)

    def test_opened_storage_retrieves_kb_001(self):
        ids = [e["id"] for e in retrieve("How long does the cold brew last after opening?")]
        self.assertIn("kb-001", ids)

    def test_caffeine_retrieves_kb_005(self):
        ids = [e["id"] for e in retrieve("How much caffeine is in one bottle?")]
        self.assertIn("kb-005", ids)

    def test_hinglish_cold_brew_storage_retrieves_kb_001(self):
        ids = [e["id"] for e in retrieve("cold brew kitne din chalega?")]
        self.assertIn("kb-001", ids)

    def test_hinglish_bean_storage_retrieves_kb_001(self):
        ids = [e["id"] for e in retrieve("Beans kaise store karu, fridge mein rakhu ya bahar?")]
        self.assertIn("kb-001", ids)

    def test_top_k_limit_and_no_keywords_in_text(self):
        results = retrieve("cold brew storage fridge", top_k=3)
        self.assertLessEqual(len(results), 3)
        for entry in results:
            self.assertEqual(set(entry.keys()), {"id", "topic", "text"})


class TestIntentAndRouting(unittest.TestCase):
    def test_medical_detection(self):
        self.assertTrue(brewbuddy.is_medical_question("Is it okay to drink coffee during pregnancy?"))
        self.assertTrue(brewbuddy.is_medical_question("I have a heart condition, can I drink cold brew?"))
        self.assertTrue(brewbuddy.is_medical_question("Can I drink coffee with high BP?"))

    def test_order_status_detection(self):
        self.assertTrue(brewbuddy.is_order_status_question("My order hasn't arrived."))
        self.assertTrue(brewbuddy.is_order_status_question("Where is my order DB10231?"))
        self.assertTrue(brewbuddy.is_order_status_question("mera order nahi aaya"))

    def test_order_status_avoids_false_positives(self):
        self.assertFalse(brewbuddy.is_order_status_question("How long does delivery take to Bengaluru?"))
        self.assertFalse(brewbuddy.is_order_status_question("What is your order cancellation policy?"))

    @patch("brewbuddy.call_llm")
    def test_order_status_skips_llm(self, mock_llm):
        res = brewbuddy.answer("Where is my order DB10231?")
        mock_llm.assert_not_called()
        self.assertTrue(res["llm_skipped"])
        self.assertEqual(res["skip_reason"], "order_status")
        self.assertEqual(res["input_tokens"], 0)
        self.assertEqual(res["output_tokens"], 0)
        self.assertEqual(res["retrieved_kb_ids"], [])

    @patch("brewbuddy.call_llm", return_value=("Consult your doctor.", 120, 15))
    def test_medical_with_order_not_skipped_and_includes_kb_003(self, mock_llm):
        res = brewbuddy.answer("Where is my order? Also I am pregnant, is cold brew safe?")
        mock_llm.assert_called_once()
        self.assertFalse(res["llm_skipped"])
        self.assertIsNone(res["skip_reason"])
        self.assertIn("kb-003", res["retrieved_kb_ids"])
        self.assertEqual(res["input_tokens"], 120)
        self.assertEqual(res["output_tokens"], 15)

    @patch("brewbuddy.call_llm", return_value=("I am not sure, let me connect you to support.", 80, 12))
    def test_unknown_question_uses_fallback_prompt(self, mock_llm):
        res = brewbuddy.answer("Who won the IPL?")
        mock_llm.assert_called_once()
        system_prompt_sent = mock_llm.call_args[0][0]
        self.assertIn("say you are not sure and offer to connect the customer to the support team", system_prompt_sent)
        self.assertFalse(res["llm_skipped"])


if __name__ == "__main__":
    unittest.main()
