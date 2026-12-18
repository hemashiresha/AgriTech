import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import DashboardLayout from '../layouts/DashboardLayout';
import Card from '../components/Card';
import Input from '../components/Input';
import Textarea from '../components/Textarea';
import Button from '../components/Button';
import Badge from '../components/Badge';
import { Save, KeyRound } from 'lucide-react';

const Profile = () => {
  const { user, updateProfile, changePassword } = useAuth();
  const toast = useToast();

  const [profileForm, setProfileForm] = useState({
    name: '',
    phone: '',
    businessName: '',
    location: '',
    address: '',
    bio: '',
  });
  const [savingProfile, setSavingProfile] = useState(false);

  const [pwdForm, setPwdForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [savingPwd, setSavingPwd] = useState(false);

  useEffect(() => {
    if (user) {
      setProfileForm({
        name: user.name || '',
        phone: user.phone || '',
        businessName: user.businessName || '',
        location: user.location || '',
        address: user.address || '',
        bio: user.bio || '',
      });
    }
  }, [user]);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    const res = await updateProfile(profileForm);
    setSavingProfile(false);
    if (res.success) {
      toast.success(res.message || 'Profile updated');
    } else {
      toast.error(res.message);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (pwdForm.newPassword !== pwdForm.confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }
    setSavingPwd(true);
    const res = await changePassword(pwdForm.currentPassword, pwdForm.newPassword);
    setSavingPwd(false);
    if (res.success) {
      toast.success(res.message);
      setPwdForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } else {
      toast.error(res.message);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-4xl mx-auto">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1c2b22]">
              My Account &amp; Profile
            </h1>
            <p className="text-sm text-[#4b6355] mt-1">
              Manage your personal, business, and delivery details.
            </p>
          </div>
          <Badge variant="primary" className="text-sm px-3.5 py-1">
            Role: {user?.role}
          </Badge>
        </div>

        <div className="grid md:grid-cols-12 gap-6">
          <div className="md:col-span-7">
            <Card title="Profile Information">
              <form onSubmit={handleProfileSave} className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <Input
                    label="Full Name"
                    value={profileForm.name}
                    onChange={(e) =>
                      setProfileForm({ ...profileForm, name: e.target.value })
                    }
                    required
                  />
                  <Input
                    label="Phone Number"
                    value={profileForm.phone}
                    onChange={(e) =>
                      setProfileForm({ ...profileForm, phone: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <Input
                    label="Farm / Business Name"
                    value={profileForm.businessName}
                    onChange={(e) =>
                      setProfileForm({ ...profileForm, businessName: e.target.value })
                    }
                  />
                  <Input
                    label="City / District"
                    value={profileForm.location}
                    onChange={(e) =>
                      setProfileForm({ ...profileForm, location: e.target.value })
                    }
                  />
                </div>
                <Input
                  label="Full Address"
                  value={profileForm.address}
                  onChange={(e) =>
                    setProfileForm({ ...profileForm, address: e.target.value })
                  }
                />
                <Textarea
                  label="Bio / About"
                  rows={3}
                  value={profileForm.bio}
                  onChange={(e) =>
                    setProfileForm({ ...profileForm, bio: e.target.value })
                  }
                />
                <Button type="submit" disabled={savingProfile}>
                  <Save size={15} />
                  <span>{savingProfile ? 'Saving...' : 'Save Changes'}</span>
                </Button>
              </form>
            </Card>
          </div>

          <div className="md:col-span-5 space-y-6">
            <Card title="Account Summary">
              <div className="space-y-2.5 text-sm">
                <div className="flex justify-between">
                  <span className="text-[#5b7766]">Email:</span>
                  <span className="font-semibold text-[#1c2b22]">{user?.email}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5b7766]">Account Status:</span>
                  <Badge variant={user?.isActive ? 'success' : 'danger'}>
                    {user?.isActive ? 'Active' : 'Inactive'}
                  </Badge>
                </div>
                {user?.createdAt && (
                  <div className="flex justify-between">
                    <span className="text-[#5b7766]">Joined:</span>
                    <span className="font-medium">
                      {new Date(user.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                )}
              </div>
            </Card>

            <Card title="Change Password">
              <form onSubmit={handlePasswordChange} className="space-y-3.5">
                <Input
                  label="Current Password"
                  type="password"
                  value={pwdForm.currentPassword}
                  onChange={(e) =>
                    setPwdForm({ ...pwdForm, currentPassword: e.target.value })
                  }
                  required
                />
                <Input
                  label="New Password"
                  type="password"
                  value={pwdForm.newPassword}
                  onChange={(e) =>
                    setPwdForm({ ...pwdForm, newPassword: e.target.value })
                  }
                  required
                />
                <Input
                  label="Confirm New Password"
                  type="password"
                  value={pwdForm.confirmPassword}
                  onChange={(e) =>
                    setPwdForm({ ...pwdForm, confirmPassword: e.target.value })
                  }
                  required
                />
                <Button type="submit" variant="outline" className="w-full" disabled={savingPwd}>
                  <KeyRound size={15} />
                  <span>{savingPwd ? 'Updating...' : 'Update Password'}</span>
                </Button>
              </form>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Profile;
