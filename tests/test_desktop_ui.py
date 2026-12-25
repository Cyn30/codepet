"""Exercise the same first run as a player, without touching their save."""

import os
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

try:
    import PySide6  # noqa: F401
except ImportError:
    raise unittest.SkipTest("Desktop extras not installed")


class FirstRunTests(unittest.TestCase):
    def test_adoption_and_home(self):
        with (
            tempfile.TemporaryDirectory() as temp,
            patch.dict(
                os.environ,
                {
                    "CODEPET_SAVE": str(Path(temp) / "save.json"),
                    "QT_QPA_PLATFORM": "offscreen",
                },
            ),
        ):
            from PySide6.QtWidgets import QApplication, QPushButton

            from codepet.dashboard import AdoptionDialog
            from codepet.desktop import CodePetApplication
            from codepet.domain import BREEDS, Household
            from codepet.storage import load

            app = QApplication.instance() or QApplication([])
            dialog = AdoptionDialog()
            dialog.show()
            adopt = dialog.findChild(QPushButton)
            dialog.name.setText("   ")
            self.assertFalse(adopt.isEnabled())
            dialog.name.setText("Chip")
            self.assertTrue(adopt.isEnabled())
            for species, breeds in BREEDS.items():
                dialog.species.setCurrentText(species)
                for breed in breeds:
                    dialog.breed.setCurrentText(breed)
                    self.assertTrue(dialog.sprites.has_animation(breed))
                    self.assertFalse(dialog.preview.pixmap().isNull())
            adopt.click()
            self.assertFalse(dialog.timer.isActive())
            household = Household()
            household.adopt(*dialog.values())
            controller = CodePetApplication(app, household)
            controller.show_dashboard()
            app.processEvents()
            self.assertIsNotNone(controller.tray.contextMenu())
            self.assertFalse(controller.tray.icon().isNull())
            controller.toggle_visibility()
            self.assertFalse(load().visible)
            self.assertEqual(load().active_pet.name, "Chip")
            controller.tray.hide()
            app.closeAllWindows()
