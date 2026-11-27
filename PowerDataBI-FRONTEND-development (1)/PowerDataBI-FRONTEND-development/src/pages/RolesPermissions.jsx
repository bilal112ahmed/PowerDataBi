import { Shield } from "lucide-react";
import { useContext } from "react";
import BackButton from "../components/utils/BackButton";
import { BusinessContext } from "./MainHome";

export default function RolesPermissions() {
  const { currentBusiness } = useContext(BusinessContext);
  return (
    <div className="min-h-full bg-gradient-to-br from-blue-50 via-white to-blue-50">
      <div className="px-8 py-6">
        <div className="max-w-screen-xl mx-auto">
          <BackButton to="/home/dashboards" label="Back to Home" />
          
          <div className="mb-6">
            <h2 className="text-2xl font-semibold mb-1" style={{color: '#2D2D7E'}}>
              Roles and Permissions
            </h2>
            <p className="text-sm text-gray-600">
              Configure user roles and access permissions
            </p>
          </div>

          {/* Placeholder Content */}
          {!currentBusiness ? (
            <div className="bg-white rounded-lg p-12 text-center border border-gray-200 shadow-sm">
              <div className="w-12 h-12 rounded-md mx-auto mb-4 flex items-center justify-center" style={{backgroundColor: '#EFF6FF'}}>
                <Shield className="w-6 h-6" style={{color: '#1EA7DE'}} />
              </div>
              <h3 className="text-lg font-semibold mb-2" style={{color: '#2D2D7E'}}>
                No Business Selected
              </h3>
              <p className="text-sm text-gray-600 mb-6 max-w-md mx-auto">
                You need to select a business to manage roles and permissions.
              </p>
            </div>
          ) : (
            <div className="bg-white rounded-lg p-12 text-center border border-gray-200 shadow-sm">
              <div className="w-12 h-12 rounded-md mx-auto mb-4 flex items-center justify-center" style={{backgroundColor: '#EFF6FF'}}>
                <Shield className="w-6 h-6" style={{color: '#1EA7DE'}} />
              </div>
              <h3 className="text-lg font-semibold mb-2" style={{color: '#2D2D7E'}}>
                Role Management
              </h3>
              <p className="text-sm text-gray-600 mb-6 max-w-md mx-auto">
                This feature is coming soon. You'll be able to define roles and set permissions here.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
