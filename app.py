from flask import Flask, request, jsonify
from flask_cors import CORS
import joblib
import pandas as pd
import os
import traceback

app = Flask(__name__)
CORS(app)

class LoanApprovalModel:
    def __init__(self):
        # Path to models folder
        model_path = os.path.join(os.getcwd(), "models")
        
        # Load pre-trained models
        # Note: Ensure scikit-learn version is 1.7.2 in your environment
        try:
            self.clf = joblib.load(os.path.join(model_path, "stage_1_rf_classifier_pipeline.pkl"))
            self.reg = joblib.load(os.path.join(model_path, "stage_2_rf_regression_pipeline.pkl"))
            print("✅ Models loaded successfully.")
        except Exception as e:
            print(f"❌ Error loading models: {e}")

    def predict(self, applicant_data):
        """Two-stage prediction: classification then regression."""
        # Convert incoming dictionary to a DataFrame
        applicant_df = pd.DataFrame([applicant_data])
        
        # Ensure the column order matches exactly what the model was trained on
        applicant_df = applicant_df[self.clf.feature_names_in_]
        
        # Stage 1: Classification (Logic: 1 = Approved, 0 = Rejected)
        approved = int(self.clf.predict(applicant_df)[0])
        
        # Debugging: Print probability to terminal to see how 'sure' the model is
        probs = self.clf.predict_proba(applicant_df)[0]
        print(f"--- DEBUG: Stage 1 Probability [Rejected, Approved] = {probs} ---")
        
        result = {"loan_status": approved}
        
        # Stage 2: Regression (Predict recommended amount only if approved)
        if approved == 1:
            try:
                applicant_df_reg = applicant_df.copy()
                
                # We attempt to use the string label first. 
                # If your OneHotEncoder was trained on 'Approved'/'Rejected' strings, this works.
                applicant_df_reg['loan_status'] = 'Approved' 
                
                # Check for feature mismatch before predicting
                applicant_df_reg = applicant_df_reg[self.reg.feature_names_in_]
                
                predicted_amount = float(self.reg.predict(applicant_df_reg)[0])
                result["regression_prediction"] = predicted_amount
                
            except Exception as reg_error:
                # If the string label causes a TypeError (like 'isnan'), 
                # we fallback to a numeric representation (1).
                print(f"--- DEBUG: Regression string attempt failed, trying numeric: {reg_error} ---")
                try:
                    applicant_df_reg['loan_status'] = 1
                    predicted_amount = float(self.reg.predict(applicant_df_reg)[0])
                    result["regression_prediction"] = predicted_amount
                except Exception as fallback_error:
                    print(f"❌ Regression Stage Failed: {fallback_error}")
                    result["regression_prediction"] = None
        else:
            result["regression_prediction"] = None
                
        return result

# Initialize the model instance
model = LoanApprovalModel()

@app.route('/api/predict', methods=['POST'])
def handle_prediction():
    try:
        data = request.json
        
        # Mapping frontend strings to the 1/0 integers the model expects
        applicant_data = {
            'no_of_dependents': int(data['no_of_dependents']),
            'education': 1 if data['education'] == "Graduate" else 0,
            'self_employed': 1 if data['self_employed'] == "Yes" else 0,
            'income_annum': float(data['income_annum']),
            'loan_amount': float(data['loan_amount']),
            'loan_term': int(data['loan_term']),
            'cibil_score': int(data['cibil_score']),
            'residential_assets_value': float(data.get('residential_assets_value', 0)),
            'commercial_assets_value': float(data.get('commercial_assets_value', 0)),
            'luxury_assets_value': float(data.get('luxury_assets_value', 0)),
            'bank_asset_value': float(data.get('bank_asset_value', 0))
        }
        
        # Pass mapped data to the class method
        result = model.predict(applicant_data)
        return jsonify(result)
        
    except Exception as e:
        # Prints full crash details to the terminal for debugging
        print("!!! BACKEND CRASH !!!")
        traceback.print_exc() 
        return jsonify({"error": str(e)}), 500

@app.route('/api/health', methods=['GET'])
def health():
    return jsonify({"status": "healthy"})

if __name__ == '__main__':
    # Use environment variable for port (required by Render)
    port = int(os.environ.get("PORT", 5000))
    # '0.0.0.0' allows the server to be accessible externally
    app.run(host='0.0.0.0', port=port)