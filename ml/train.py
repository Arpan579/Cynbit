from pathlib import Path
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import classification_report
import joblib

BASE = Path(__file__).resolve().parent
data = pd.read_csv(BASE / "data" / "sample_leads.csv")
X_train, X_test, y_train, y_test = train_test_split(
    data["message"], data["category"], test_size=0.25, random_state=42, stratify=data["category"]
)
model = Pipeline([
    ("tfidf", TfidfVectorizer(ngram_range=(1, 2), max_features=5000, stop_words="english")),
    ("classifier", LogisticRegression(max_iter=1000, class_weight="balanced"))
])
model.fit(X_train, y_train)
print(classification_report(y_test, model.predict(X_test), zero_division=0))
out = BASE / "models"
out.mkdir(exist_ok=True)
joblib.dump(model, out / "service_classifier.joblib")
print(f"Saved model to {out / 'service_classifier.joblib'}")
print("Reminder: this tiny illustrative fixture is only for pipeline demonstration.")
