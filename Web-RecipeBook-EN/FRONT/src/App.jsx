import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import GroupSelect from './pages/GroupSelect';
import Layout from './pages/Layout';
import Home from './pages/Home';
import AccountSettings from './pages/AccountSettings';
import FolderBrowse from './pages/FolderBrowse';
import RecipeDetail from './pages/RecipeDetail';
import AddRecipe from './pages/AddRecipe';
import UpdateRecipe from './pages/UpdateRecipe';

function ProtectedRoute({ children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" />;
  return children;
}

function GroupRoute({ children }) {
  const { activeGroup } = useAuth();
  if (!activeGroup) return <Navigate to="/groups" />;
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/groups" element={<ProtectedRoute><GroupSelect /></ProtectedRoute>} />

      <Route path="/" element={<ProtectedRoute><GroupRoute><Layout /></GroupRoute></ProtectedRoute>}>
        <Route index element={<Home />} />
        <Route path="settings" element={<AccountSettings />} />
        <Route path="folders/all" element={<FolderBrowse mode="all" />} />
        <Route path="folders/favorites" element={<FolderBrowse mode="favorites" />} />
        <Route path="folders/my" element={<FolderBrowse mode="my" />} />
        <Route path="folders/messages" element={<FolderBrowse mode="messages" />} />
        <Route path="folder/:folderCode/:mode" element={<FolderBrowse mode="recipes" />} />
        <Route path="recipe/:code" element={<RecipeDetail />} />
        <Route path="add-recipe" element={<AddRecipe />} />
        <Route path="update-recipe/:code" element={<UpdateRecipe />} />
      </Route>

      <Route path="*" element={<Navigate to="/login" />} />
    </Routes>
  );
}
