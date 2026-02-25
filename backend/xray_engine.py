
import torch
import torchxrayvision as xrv
import numpy as np
from PIL import Image
import io
import torchvision.transforms as transforms

class XRayModel:
    def __init__(self):
        print("Loading X-Ray Model (DenseNet121)... This may take a moment.")
        # Load the model
        self.model = xrv.models.DenseNet(weights="densenet121-res224-all")
        self.model.eval()
        print("Model loaded successfully.")

    def preprocess(self, image_bytes):
        """
        Preprocess image following TorchXRayVision's exact requirements:
        1. Convert to grayscale numpy float32 array
        2. Normalize to [-1024, 1024] using xrv.datasets.normalize
        3. Resize to 224x224
        4. Add batch + channel dimensions
        """
        # Open image and convert to grayscale
        img = Image.open(io.BytesIO(image_bytes)).convert('L')

        # Convert to float32 numpy array — MUST be float before normalizing
        img_arr = np.array(img).astype(np.float32)

        # Normalize to the [-1024, 1024] range that TorchXRayVision expects
        # maxval=255 because our uint8 grayscale image has values 0-255
        img_arr = xrv.datasets.normalize(img_arr, maxval=255, reshape=False)

        # Resize to 224x224 using torchvision transforms (works on tensors)
        # Add channel dim first: (H, W) -> (1, H, W) for transforms
        img_tensor = torch.from_numpy(img_arr).unsqueeze(0)  # (1, H, W)

        # Resize to 224x224
        resize = transforms.Resize((224, 224), antialias=True)
        img_tensor = resize(img_tensor)

        # Add batch dimension: (1, H, W) -> (1, 1, H, W)
        img_tensor = img_tensor.unsqueeze(0)

        return img_tensor

    def predict(self, image_bytes):
        img_tensor = self.preprocess(image_bytes)

        with torch.no_grad():
            outputs = self.model(img_tensor)

        # The model outputs logits (raw unbounded values), not probabilities.
        # Apply sigmoid to convert to probabilities between 0 and 1.
        probabilities = torch.sigmoid(outputs)

        results = {}
        for i, pathology in enumerate(self.model.pathologies):
            score = probabilities[0][i].item()
            results[pathology] = score

        return results

# Singleton-ish usage
# We will instantiate in main.py
