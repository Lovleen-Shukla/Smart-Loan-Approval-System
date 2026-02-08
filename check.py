import joblib
import os

def inspect_models():
    model_path = "models" # Ensure this matches your folder structure
    
    try:
        clf = joblib.load(os.path.join(model_path, "stage_1_rf_classifier_pipeline.pkl"))
        reg = joblib.load(os.path.join(model_path, "stage_2_rf_regression_pipeline.pkl"))
        
        print("--- CLASSIFIER (Stage 1) ---")
        if hasattr(clf, 'feature_names_in_'):
            print(f"Features Expected: {list(clf.feature_names_in_)}")
        else:
            print("No feature names found (Model might not be a Pipeline/v1.0+)")

        print("\n--- REGRESSOR (Stage 2) ---")
        if hasattr(reg, 'feature_names_in_'):
            print(f"Features Expected: {list(reg.feature_names_in_)}")
        else:
            print("No feature names found")
            
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    inspect_models()