import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ActivityIndicator } from 'react-native';
const supabase = require('../supabase').supabase;

export default function AuthScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mode, setMode] = useState('signIn'); // signIn | signUp | reset | checkEmail
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    if (mode !== 'checkEmail') return;
    let mounted = true;
    setChecking(true);
    const interval = setInterval(async () => {
      const { data } = await supabase.auth.getSession();
      if (!mounted) return;
      if (data?.session) setChecking(false);
    }, 2000);
    return () => { mounted = false; clearInterval(interval); };
  }, [mode]);

  const onSignIn = async () => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) Alert.alert('Innlogging feilet', error.message);
  };
  const onSignUp = async () => {
    const { error } = await supabase.auth.signUp({ email, password });
    if (error) Alert.alert('Registrering feilet', error.message);
    else { Alert.alert('Sjekk e-post', 'Bekreft e-posten din.'); setMode('checkEmail'); }
  };
  const onReset = async () => {
    const { error } = await supabase.auth.resetPasswordForEmail(email);
    if (error) Alert.alert('Kunne ikke sende reset', error.message);
    else Alert.alert('Sjekk e-post', 'Lenke for nytt passord sendt.');
  };

  const Btn = ({ title, onPress, disabled }) => (
    <TouchableOpacity style={[s.btn, disabled && { opacity: 0.6 }]} onPress={onPress} disabled={disabled}>
      <Text style={s.btnText}>{title}</Text>
    </TouchableOpacity>
  );

  if (mode === 'checkEmail') {
    return (
      <View style={s.container}>
        <Text style={s.title}>Bekreft e-posten</Text>
        <Text style={s.text}>Vi har sendt en lenke til{"\n"}<Text style={{ fontWeight: '800' }}>{email}</Text></Text>
        <Text style={[s.text, { marginTop: 8 }]}>Når du har trykket på lenken, hopper appen videre automatisk.</Text>
        <View style={{ height: 16 }} />
        <Btn title="Bytt e-post" onPress={() => setMode('signUp')} />
        <View style={{ height: 8 }} />
        {checking ? <ActivityIndicator /> : null}
      </View>
    );
  }

  return (
    <View style={s.container}>
      <Text style={s.title}>Turappen</Text>
      <TextInput style={s.input} placeholder="E-post" keyboardType="email-address" autoCapitalize="none" value={email} onChangeText={setEmail} />
      {mode !== 'reset' && <TextInput style={s.input} placeholder="Passord" secureTextEntry value={password} onChangeText={setPassword} />}
      {mode === 'signIn' && <Btn title="Logg inn" onPress={onSignIn} />}
      {mode === 'signUp' && <Btn title="Opprett konto" onPress={onSignUp} />}
      {mode === 'reset' && <Btn title="Send tilbakestilling" onPress={onReset} />}
      <View style={{ height: 16 }} />
      {mode !== 'signIn' && <TouchableOpacity onPress={() => setMode('signIn')}><Text style={s.link}>Har konto? Logg inn</Text></TouchableOpacity>}
      {mode !== 'signUp' && <TouchableOpacity onPress={() => setMode('signUp')}><Text style={s.link}>Ny her? Opprett konto</Text></TouchableOpacity>}
      {mode !== 'reset' && <TouchableOpacity onPress={() => setMode('reset')}><Text style={s.link}>Glemt passord?</Text></TouchableOpacity>}
    </View>
  );
}
const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#e9dfc8', padding: 24, justifyContent: 'center' },
  title: { fontSize: 28, fontWeight: '800', textAlign: 'center', marginBottom: 24 },
  text: { textAlign: 'center', lineHeight: 20 },
  input: { backgroundColor: '#fff', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12, marginBottom: 12, borderWidth: 1, borderColor: '#d9cdb6' },
  btn: { backgroundColor: '#2f4f2f', paddingVertical: 14, borderRadius: 10, alignItems: 'center' },
  btnText: { color: '#fff', fontWeight: '800' },
  link: { color: '#2f4f2f', textAlign: 'center', marginTop: 4, textDecorationLine: 'underline' },
});
