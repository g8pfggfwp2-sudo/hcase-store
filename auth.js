
(() => {
  const cfg = window.HCASE_SUPABASE_CONFIG || {};
  const ready = window.supabase && cfg.url && cfg.anonKey;

  const $ = id => document.getElementById(id);
  const message = $('authMessage');

  function say(text, type = '') {
    if (!message) return;
    message.textContent = text;
    message.className = 'auth-message ' + type;
  }

  if (!ready) {
    say('Não foi possível conectar ao Supabase. Confira a configuração.', 'error');
    return;
  }

  const client = window.supabase.createClient(cfg.url, cfg.anonKey);

  // Alternar entre login e cadastro
  function showTab(tab) {
    const login = tab === 'login';

    $('loginForm').style.display = login ? '' : 'none';
    $('signupForm').style.display = login ? 'none' : '';

    $('loginTab').classList.toggle('active', login);
    $('signupTab').classList.toggle('active', !login);

    $('authTitle').textContent = login ? 'Bem-vindo de volta' : 'Criar conta';
    $('authSubtitle').textContent = login
      ? 'Entre na sua conta HCASE.'
      : 'Crie sua conta para continuar.';

    say('');
  }

  $('loginTab').addEventListener('click', () => showTab('login'));
  $('signupTab').addEventListener('click', () => showTab('signup'));

  // Login com e-mail e senha
  $('loginForm').addEventListener('submit', async event => {
    event.preventDefault();

    const email = $('loginEmail').value.trim();
    const password = $('loginPassword').value;

    const button = $('loginSubmit');
    button.disabled = true;
    say('Entrando...');

    const { error } = await client.auth.signInWithPassword({
      email,
      password
    });

    button.disabled = false;

    if (error) {
      say('Não foi possível entrar: ' + error.message, 'error');
      return;
    }

    say('Login realizado! Abrindo sua conta...', 'success');
    location.replace('conta.html');
  });

  // Criar conta
  $('signupForm').addEventListener('submit', async event => {
    event.preventDefault();

    const name = $('signupName').value.trim();
    const email = $('signupEmail').value.trim();
    const phone = $('signupPhone').value.trim();
    const password = $('signupPassword').value;
    const confirm = $('signupConfirm').value;

    if (password !== confirm) {
      say('As senhas não são iguais.', 'error');
      return;
    }

    if (password.length < 6) {
      say('A senha precisa ter pelo menos 6 caracteres.', 'error');
      return;
    }

    const button = $('signupSubmit');
    button.disabled = true;
    say('Criando sua conta...');

    const { data, error } = await client.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: name,
          phone: phone
        },
        emailRedirectTo: location.origin + '/conta.html'
      }
    });

    button.disabled = false;

    if (error) {
      say('Não foi possível criar a conta: ' + error.message, 'error');
      return;
    }

    if (data.session) {
      location.replace('conta.html');
      return;
    }

    say('Conta criada! Confira seu e-mail para confirmar o cadastro.', 'success');
  });

  // Recuperar senha
  $('forgotPassword').addEventListener('click', async event => {
    event.preventDefault();

    const email = $('loginEmail').value.trim();

    if (!email) {
      say('Digite seu e-mail primeiro.', 'error');
      return;
    }

    say('Enviando instruções...');

    const { error } = await client.auth.resetPasswordForEmail(email, {
      redirectTo: location.origin + '/auth.html'
    });

    if (error) {
      say('Erro: ' + error.message, 'error');
      return;
    }

    say('Se o e-mail estiver cadastrado, você receberá as instruções.', 'success');
  });

  // Login com Google ou Apple
  async function socialLogin(provider) {
    say('Conectando com ' + provider + '...');

    const { error } = await client.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: location.origin + '/conta.html'
      }
    });

    if (error) {
      say('Erro ao conectar: ' + error.message, 'error');
    }
  }

  $('googleLogin').addEventListener('click', () => socialLogin('google'));
  $('appleLogin').addEventListener('click', () => socialLogin('apple'));

  // Se já estiver conectado, abrir a conta
  client.auth.getSession().then(({ data, error }) => {
    if (!error && data.session) {
      location.replace('conta.html');
    }
  });
})();
