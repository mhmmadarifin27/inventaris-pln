<script setup lang="ts">
import { Save, Lock } from 'lucide-vue-next';

const { user, saveSession } = useAuth();
const supabase = useSupabase();
const toast = useToast();

const profile = reactive({
  name: user.value?.name || '',
  nip: user.value?.nip || '',
  bidang: user.value?.bidang || '',
  phone: user.value?.phone || '',
});

const passForm = reactive({
  oldPassword: '',
  newPassword: '',
  confirmPassword: '',
});

const savingProfile = ref(false);
const savingPass = ref(false);

watch(
  user,
  (u) => {
    if (!u) return;
    profile.name = u.name || '';
    profile.nip = u.nip || '';
    profile.bidang = u.bidang || '';
    profile.phone = u.phone || '';
  },
  { immediate: true }
);

const handleSaveProfile = async () => {
  if (!user.value) return;
  savingProfile.value = true;
  try {
    await $fetch('/api/users', {
      method: 'PUT',
      body: {
        id: user.value.id,
        name: profile.name.trim(),
        nip: profile.nip.trim(),
        bidang: profile.bidang.trim(),
        phone: profile.phone.trim(),
      },
    });
    saveSession({
      ...user.value,
      name: profile.name.trim(),
      nip: profile.nip.trim(),
      bidang: profile.bidang.trim(),
      phone: profile.phone.trim(),
    });
    toast.success('Profil akun berhasil diperbarui di Supabase.');
  } catch (err: any) {
    toast.error(err?.data?.statusMessage || 'Gagal memperbarui profil.');
  } finally {
    savingProfile.value = false;
  }
};

const handleChangePassword = async () => {
  if (!user.value?.email) return;
  if (passForm.newPassword.length < 6) {
    toast.error('Kata sandi baru minimal 6 karakter.');
    return;
  }
  if (passForm.newPassword !== passForm.confirmPassword) {
    toast.error('Konfirmasi kata sandi baru tidak cocok.');
    return;
  }

  savingPass.value = true;
  try {
    const { error: verifyErr } = await supabase.auth.signInWithPassword({
      email: user.value.email,
      password: passForm.oldPassword,
    });
    if (verifyErr) {
      toast.error('Kata sandi saat ini tidak sesuai.');
      return;
    }

    const { error: updErr } = await supabase.auth.updateUser({
      password: passForm.newPassword,
    });
    if (updErr) {
      toast.error(updErr.message || 'Gagal mengganti kata sandi.');
      return;
    }

    passForm.oldPassword = '';
    passForm.newPassword = '';
    passForm.confirmPassword = '';
    toast.success('Kata sandi berhasil diperbarui di Supabase Auth.');
  } finally {
    savingPass.value = false;
  }
};
</script>

<template>
  <div class="grid grid-cols-1 lg:grid-cols-2 gap-5">
    <!-- Edit Profile -->
    <div class="card p-6">
      <h3 class="text-base font-bold text-slate-900">Informasi Profil Akun</h3>
      <p class="text-xs text-slate-500 mt-0.5 mb-5">Perubahan profil disinkronkan ke database Supabase</p>

      <form class="space-y-4" @submit.prevent="handleSaveProfile">
        <div>
          <label class="input-label">Email Login</label>
          <input :value="user?.email" type="email" class="input bg-slate-50 text-slate-500" disabled />
        </div>
        <div>
          <label class="input-label">Nama Lengkap *</label>
          <input v-model="profile.name" type="text" class="input" required />
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label class="input-label">NIP</label>
            <input v-model="profile.nip" type="text" class="input font-mono" />
          </div>
          <div>
            <label class="input-label">Bidang / Bagian</label>
            <input v-model="profile.bidang" type="text" class="input" />
          </div>
        </div>
        <button type="submit" class="btn-primary text-xs py-2.5" :disabled="savingProfile">
          <Save class="w-4 h-4" />
          <span>{{ savingProfile ? 'Menyimpan...' : 'Simpan Profil' }}</span>
        </button>
      </form>
    </div>

    <!-- Change Password -->
    <div class="card p-6">
      <h3 class="text-base font-bold text-slate-900">Ubah Kata Sandi</h3>
      <p class="text-xs text-slate-500 mt-0.5 mb-5">Mengubah kata sandi akun Anda secara langsung di Supabase Auth</p>

      <form class="space-y-4" @submit.prevent="handleChangePassword">
        <div>
          <label class="input-label">Kata Sandi Saat Ini *</label>
          <input v-model="passForm.oldPassword" type="password" class="input" required />
        </div>
        <div>
          <label class="input-label">Kata Sandi Baru *</label>
          <input v-model="passForm.newPassword" type="password" class="input" minlength="6" required />
        </div>
        <div>
          <label class="input-label">Konfirmasi Kata Sandi Baru *</label>
          <input v-model="passForm.confirmPassword" type="password" class="input" minlength="6" required />
        </div>
        <button type="submit" class="btn-warning text-xs py-2.5" :disabled="savingPass">
          <Lock class="w-4 h-4" />
          <span>{{ savingPass ? 'Memperbarui...' : 'Perbarui Kata Sandi' }}</span>
        </button>
      </form>
    </div>
  </div>
</template>
