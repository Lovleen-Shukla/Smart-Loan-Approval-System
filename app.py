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
        try:
            self.clf = joblib.load(os.path.join(model_path, "stage_1_rf_classifier_pipeline.pkl"))
            self.reg = joblib.load(os.path.join(model_path, "stage_2_rf_regression_pipeline.pkl"))
            print("✅ Models loaded successfully.")
            print(f"DEBUG: Classifier Features: {list(self.clf.feature_names_in_)}")
            print(f"DEBUG: Regressor Features: {list(self.reg.feature_names_in_)}")
        except Exception as e:
            print(f"❌ Error loading models: {e}")

    def predict(self, applicant_data):
        """Two-stage prediction: classification then regression."""
        # Convert incoming dictionary to a DataFrame
        applicant_df = pd.DataFrame([applicant_data])
        
        # --- STAGE 1: CLASSIFICATION ---
        # Ensure we only use features the classifier was trained on (includes loan_amount)
        clf_features = self.clf.feature_names_in_
        applicant_df_clf = applicant_df[clf_features]
        
        approved = int(self.clf.predict(applicant_df_clf)[0])
        
        # Debugging: Print probability to terminal
        probs = self.clf.predict_proba(applicant_df_clf)[0]
        print(f"--- DEBUG: Stage 1 Probability [Rejected, Approved] = {probs} ---")
        
        result = {"loan_status": approved}
        
        # --- STAGE 2: REGRESSION ---
        # Predict recommended amount only if approved
        if approved == 1:
            try:
                # Prepare data for regression
                applicant_df_reg = applicant_df.copy()
                
                # Add the required loan_status column (as numeric 1 for 'Approved')
                applicant_df_reg['loan_status'] = 1 
                
                # IMPORTANT: Filter and reorder columns for the regressor 
                # (This will automatically drop 'loan_amount' which Stage 2 does not use)
                reg_features = self.reg.feature_names_in_
                applicant_df_reg = applicant_df_reg[reg_features]
                
                predicted_amount = float(self.reg.predict(applicant_df_reg)[0])
                result["regression_prediction"] = predicted_amount
                
            except Exception as reg_error:
                print(f"❌ Regression Stage Failed: {reg_error}")
                traceback.print_exc() 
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
        print("!!! BACKEND CRASH !!!")
        traceback.print_exc() 
        return jsonify({"error": str(e)}), 500

@app.route('/api/health', methods=['GET'])
def health():
    return jsonify({"status": "healthy"})

if __name__ == '__main__':
    port = int(os.environ.get("PORT", 5000))
    app.run(host='0.0.0.0', port=port)