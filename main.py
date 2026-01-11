import joblib
import os
import pandas as pd

class LoanApprovalApp:
    def __init__(self, classifier='stage_1_rf_classifier_pipeline.pkl', 
                 regressor="stage_2_rf_regression_pipeline.pkl"):
        model_path = os.path.join(os.getcwd(), "models")
        
        self.clf = joblib.load(os.path.join(model_path, classifier))
        self.reg = joblib.load(os.path.join(model_path, regressor))

    def get_user_input(self):
        """Get user input from command line"""
        print("--- Enter Applicant Details ---\n")
        
        data = {}
        data["no_of_dependents"] = int(input("No. of Dependents: "))
        data["education"] = input("Education (Graduate/Not Graduate): ")
        data["self_employed"] = input("Self Employed (Yes/No): ")
        data["income_annum"] = float(input("Annual Income: "))
        data["loan_amount"] = float(input("Loan Amount Requested: "))
        data["loan_term"] = int(input("Loan Term (in years): "))
        data["cibil_score"] = int(input("CIBIL Score: "))
        data["residential_assets_value"] = float(input("Residential Assets Value: "))
        data["commercial_assets_value"] = float(input("Commercial Assets Value: "))
        data["luxury_assets_value"] = float(input("Luxury Assets Value: "))
        data["bank_asset_value"] = float(input("Bank Asset Value: "))

        return pd.DataFrame([data])

    def two_stage_predict(self, applicant_df):
        """Two-stage prediction: classification then regression"""
        out = {}
        
        # Ensure correct column order
        applicant_df = applicant_df[self.clf.feature_names_in_]
        
        # Stage 1: Classification
        approve = self.clf.predict(applicant_df)[0]
        out["loan_status"] = int(approve)
        
        # Stage 2: Regression (only if approved)
        if approve == 1:
            applicant_df_reg = applicant_df.copy()
            applicant_df_reg['loan_status'] = 'Approved'
            pred = self.reg.predict(applicant_df_reg)[0]
            out["regression_prediction"] = float(pred)
        else:
            out["regression_prediction"] = None
        
        return out

    def run(self):
        """Main application flow"""
        print("\n" + "="*40)
        print("  Loan Approval Application ")
        print("="*40 + "\n")
        
        # Get user input
        applicant_df = self.get_user_input()
        
        # Get prediction
        result = self.two_stage_predict(applicant_df)
        
        # Display results
        print("\n" + "-"*30)
        print("RESULT")
        print("-"*30)
        
        if result["loan_status"] == 1:
            print("✅ Loan Status: APPROVED")
            if result["regression_prediction"]:
                print(f"💰 Recommended Loan Amount: ₹{result['regression_prediction']:,.2f}")
        else:
            print("❌ Loan Status: REJECTED")
        
        print("-"*30 + "\n")
        return result
    
if __name__ == "__main__":
    app = LoanApprovalApp()
    app.run()
