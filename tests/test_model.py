import unittest

from model import FollowThroughModel


class FollowThroughModelTests(unittest.TestCase):
    def setUp(self):
        self.model = FollowThroughModel()

    def test_prediction_is_bounded_and_explains_limitations(self):
        result = self.model.predict(4, 30, 0.7, 0.65)
        self.assertGreaterEqual(result["probability"], 0)
        self.assertLessEqual(result["probability"], 1)
        self.assertIn("generated examples", result["limitation"])

    def test_values_are_clamped_to_supported_ranges(self):
        result = self.model.predict(40, 1, 2, -1)
        self.assertEqual(result["inputs"], {
            "hours_per_week": 14.0, "task_minutes": 10,
            "consistency": 1.0, "confidence": 0.0,
        })

    def test_non_finite_input_is_rejected(self):
        with self.assertRaises(ValueError):
            self.model.predict(float("nan"), 30, 0.5, 0.5)


if __name__ == "__main__":
    unittest.main()
