// Cloud backup & sync (optional). Off by default: everything works on the device alone.
// Turning it on makes a sync code; typing that code on another device (phone, tablet, web)
// joins the same cloud copy. No account, no email: whoever has the code can open the copy.
// Shown in adult Settings and in the parent area; it covers every profile on the device.

import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import { Card, H, Muted } from '@/components/screens/kit';
import { Button, colors, font, IconText, radius, size, T } from '@/components/ui';
import { formatSyncCode, parseSyncCode } from '@/lib/sync/code';
import { useApp } from '@/lib/progress/store';
import type { Lang } from '@/lib/types';

const L = {
  en: {
    title: 'Cloud backup & sync',
    off: 'Your progress is saved on this device. Turn on cloud sync to back it up and use Shuka on more than one device (phone, tablet, web).',
    what: 'What is uploaded: profile names (nicknames) and learning progress for every profile on this device. No email, no account, no tracking.',
    turnOn: 'Turn on cloud sync',
    haveCode: 'I have a sync code',
    codeLabel: 'Sync code from your other device',
    join: 'Use this code',
    cancel: 'Cancel',
    on: 'Cloud sync is on.',
    yourCode: 'Your sync code',
    keepCode: 'Write it down or keep it somewhere safe. Type it on another device to sync with this one. Anyone with the code can see and change this progress, so share it only with your family.',
    show: 'Show code',
    hide: 'Hide code',
    syncNow: 'Sync now',
    syncing: 'Syncing…',
    last: (when: string) => `Last synced: ${when}`,
    never: 'Not synced yet',
    stop: 'Turn off on this device',
    stopSure: 'Turn off cloud sync on this device? Progress stays on this device. The cloud copy stays too, unless you delete it.',
    stopKeep: 'Turn off, keep cloud copy',
    stopDelete: 'Turn off and delete cloud copy',
    errors: {
      network: 'Could not reach the sync server. Check the internet connection; your progress is safe on this device.',
      server: 'The sync server had a problem. Please try again later.',
      not_found: 'No cloud copy has this code. Check the code and try again.',
      conflict: 'Another device was syncing at the same time. Please try again.',
    },
  },
  hi: {
    title: 'क्लाउड बैकअप और सिंक',
    off: 'आपकी प्रगति इसी डिवाइस पर सहेजी जाती है। बैकअप लेने और शुक को एक से अधिक डिवाइस (फ़ोन, टैबलेट, वेब) पर चलाने के लिए क्लाउड सिंक चालू करें।',
    what: 'क्या अपलोड होता है: इस डिवाइस की हर प्रोफ़ाइल का नाम (उपनाम) और सीखने की प्रगति। कोई ईमेल नहीं, कोई खाता नहीं, कोई ट्रैकिंग नहीं।',
    turnOn: 'क्लाउड सिंक चालू करें',
    haveCode: 'मेरे पास सिंक कोड है',
    codeLabel: 'दूसरे डिवाइस का सिंक कोड',
    join: 'यह कोड इस्तेमाल करें',
    cancel: 'रद्द करें',
    on: 'क्लाउड सिंक चालू है।',
    yourCode: 'आपका सिंक कोड',
    keepCode: 'इसे लिख लें या किसी सुरक्षित जगह रखें। किसी दूसरे डिवाइस पर यह कोड डालें तो वह इस डिवाइस से सिंक होगा। कोड जिसके पास है वह यह प्रगति देख और बदल सकता है, इसलिए केवल अपने परिवार को दें।',
    show: 'कोड दिखाएँ',
    hide: 'कोड छिपाएँ',
    syncNow: 'अभी सिंक करें',
    syncing: 'सिंक हो रहा है…',
    last: (when: string) => `पिछला सिंक: ${when}`,
    never: 'अभी तक सिंक नहीं हुआ',
    stop: 'इस डिवाइस पर बंद करें',
    stopSure: 'इस डिवाइस पर क्लाउड सिंक बंद करें? प्रगति इस डिवाइस पर बनी रहेगी। क्लाउड की प्रति भी बनी रहेगी, जब तक आप उसे मिटा न दें।',
    stopKeep: 'बंद करें, क्लाउड प्रति रखें',
    stopDelete: 'बंद करें और क्लाउड प्रति मिटाएँ',
    errors: {
      network: 'सिंक सर्वर तक नहीं पहुँच सके। इंटरनेट जाँचें; आपकी प्रगति इस डिवाइस पर सुरक्षित है।',
      server: 'सिंक सर्वर में समस्या आई। कृपया बाद में फिर कोशिश करें।',
      not_found: 'इस कोड की कोई क्लाउड प्रति नहीं मिली। कोड जाँचकर फिर कोशिश करें।',
      conflict: 'उसी समय कोई दूसरा डिवाइस सिंक कर रहा था। कृपया फिर कोशिश करें।',
    },
  },
  mr: {
    title: 'क्लाउड बॅकअप आणि सिंक',
    off: 'तुमची प्रगती याच डिव्हाइसवर साठवलेली आहे. बॅकअपसाठी आणि शुक एकापेक्षा जास्त डिव्हाइसवर (फोन, टॅबलेट, वेब) वापरण्यासाठी क्लाउड सिंक चालू करा.',
    what: 'काय अपलोड होते: या डिव्हाइसवरच्या प्रत्येक प्रोफाइलचे नाव (टोपणनाव) आणि शिकण्याची प्रगती. ईमेल नाही, खाते नाही, पाळत नाही.',
    turnOn: 'क्लाउड सिंक चालू करा',
    haveCode: 'माझ्याकडे सिंक कोड आहे',
    codeLabel: 'दुसऱ्या डिव्हाइसचा सिंक कोड',
    join: 'हा कोड वापरा',
    cancel: 'रद्द करा',
    on: 'क्लाउड सिंक चालू आहे.',
    yourCode: 'तुमचा सिंक कोड',
    keepCode: 'तो लिहून ठेवा किंवा सुरक्षित जागी ठेवा. दुसऱ्या डिव्हाइसवर हा कोड टाकला की ते या डिव्हाइसशी सिंक होईल. ज्याच्याकडे कोड आहे त्याला ही प्रगती बघता आणि बदलता येते, म्हणून तो फक्त तुमच्या कुटुंबालाच द्या.',
    show: 'कोड दाखवा',
    hide: 'कोड लपवा',
    syncNow: 'आता सिंक करा',
    syncing: 'सिंक होत आहे…',
    last: (when: string) => `शेवटचे सिंक: ${when}`,
    never: 'अजून सिंक झालेले नाही',
    stop: 'या डिव्हाइसवर बंद करा',
    stopSure: 'या डिव्हाइसवर क्लाउड सिंक बंद करायचे का? प्रगती या डिव्हाइसवर राहील. तुम्ही पुसून टाकेपर्यंत क्लाउडवरची प्रतही राहील.',
    stopKeep: 'बंद करा, क्लाउड प्रत ठेवा',
    stopDelete: 'बंद करा आणि क्लाउड प्रत पुसून टाका',
    errors: {
      network: 'सिंक सर्व्हरपर्यंत पोहोचता आले नाही. इंटरनेट तपासा; तुमची प्रगती या डिव्हाइसवर सुरक्षित आहे.',
      server: 'सिंक सर्व्हरमध्ये अडचण आली. कृपया नंतर पुन्हा प्रयत्न करा.',
      not_found: 'या कोडची क्लाउड प्रत सापडली नाही. कोड तपासून पुन्हा प्रयत्न करा.',
      conflict: 'त्याच वेळी दुसरे डिव्हाइस सिंक करत होते. कृपया पुन्हा प्रयत्न करा.',
    },
  },
  pa: {
    title: 'ਕਲਾਊਡ ਬੈਕਅੱਪ ਅਤੇ ਸਿੰਕ',
    off: 'ਤੁਹਾਡੀ ਤਰੱਕੀ ਇਸੇ ਡਿਵਾਈਸ ਉੱਤੇ ਸਾਂਭੀ ਹੋਈ ਹੈ। ਬੈਕਅੱਪ ਲਈ ਅਤੇ ਸ਼ੁਕ ਨੂੰ ਇੱਕ ਤੋਂ ਵੱਧ ਡਿਵਾਈਸਾਂ (ਫ਼ੋਨ, ਟੈਬਲੈੱਟ, ਵੈੱਬ) ਉੱਤੇ ਵਰਤਣ ਲਈ ਕਲਾਊਡ ਸਿੰਕ ਚਾਲੂ ਕਰੋ।',
    what: 'ਕੀ ਅੱਪਲੋਡ ਹੁੰਦਾ ਹੈ: ਇਸ ਡਿਵਾਈਸ ਦੀ ਹਰ ਪ੍ਰੋਫ਼ਾਈਲ ਦਾ ਨਾਂ (ਛੋਟਾ ਨਾਂ) ਅਤੇ ਸਿੱਖਣ ਦੀ ਤਰੱਕੀ। ਨਾ ਈਮੇਲ, ਨਾ ਖਾਤਾ, ਨਾ ਨਿਗਰਾਨੀ।',
    turnOn: 'ਕਲਾਊਡ ਸਿੰਕ ਚਾਲੂ ਕਰੋ',
    haveCode: 'ਮੇਰੇ ਕੋਲ ਸਿੰਕ ਕੋਡ ਹੈ',
    codeLabel: 'ਦੂਜੇ ਡਿਵਾਈਸ ਦਾ ਸਿੰਕ ਕੋਡ',
    join: 'ਇਹ ਕੋਡ ਵਰਤੋ',
    cancel: 'ਰੱਦ ਕਰੋ',
    on: 'ਕਲਾਊਡ ਸਿੰਕ ਚਾਲੂ ਹੈ।',
    yourCode: 'ਤੁਹਾਡਾ ਸਿੰਕ ਕੋਡ',
    keepCode: 'ਇਸ ਨੂੰ ਲਿਖ ਲਓ ਜਾਂ ਕਿਸੇ ਸੁਰੱਖਿਅਤ ਥਾਂ ਰੱਖੋ। ਦੂਜੇ ਡਿਵਾਈਸ ਉੱਤੇ ਇਹ ਕੋਡ ਪਾਓ ਤਾਂ ਉਹ ਇਸ ਡਿਵਾਈਸ ਨਾਲ ਸਿੰਕ ਹੋਵੇਗਾ। ਜਿਸ ਕੋਲ ਕੋਡ ਹੈ, ਉਹ ਇਹ ਤਰੱਕੀ ਦੇਖ ਅਤੇ ਬਦਲ ਸਕਦਾ ਹੈ, ਇਸ ਲਈ ਇਹ ਸਿਰਫ਼ ਆਪਣੇ ਪਰਿਵਾਰ ਨੂੰ ਦਿਓ।',
    show: 'ਕੋਡ ਦਿਖਾਓ',
    hide: 'ਕੋਡ ਲੁਕਾਓ',
    syncNow: 'ਹੁਣੇ ਸਿੰਕ ਕਰੋ',
    syncing: 'ਸਿੰਕ ਹੋ ਰਿਹਾ ਹੈ…',
    last: (when: string) => `ਪਿਛਲਾ ਸਿੰਕ: ${when}`,
    never: 'ਅਜੇ ਸਿੰਕ ਨਹੀਂ ਹੋਇਆ',
    stop: 'ਇਸ ਡਿਵਾਈਸ ਉੱਤੇ ਬੰਦ ਕਰੋ',
    stopSure: 'ਇਸ ਡਿਵਾਈਸ ਉੱਤੇ ਕਲਾਊਡ ਸਿੰਕ ਬੰਦ ਕਰਨਾ ਹੈ? ਤਰੱਕੀ ਇਸ ਡਿਵਾਈਸ ਉੱਤੇ ਰਹੇਗੀ। ਕਲਾਊਡ ਵਾਲੀ ਕਾਪੀ ਵੀ ਰਹੇਗੀ, ਜਦੋਂ ਤੱਕ ਤੁਸੀਂ ਉਸ ਨੂੰ ਮਿਟਾਉਂਦੇ ਨਹੀਂ।',
    stopKeep: 'ਬੰਦ ਕਰੋ, ਕਲਾਊਡ ਕਾਪੀ ਰੱਖੋ',
    stopDelete: 'ਬੰਦ ਕਰੋ ਅਤੇ ਕਲਾਊਡ ਕਾਪੀ ਮਿਟਾਓ',
    errors: {
      network: 'ਸਿੰਕ ਸਰਵਰ ਤੱਕ ਨਹੀਂ ਪਹੁੰਚ ਸਕੇ। ਇੰਟਰਨੈੱਟ ਦੇਖੋ; ਤੁਹਾਡੀ ਤਰੱਕੀ ਇਸ ਡਿਵਾਈਸ ਉੱਤੇ ਸੁਰੱਖਿਅਤ ਹੈ।',
      server: 'ਸਿੰਕ ਸਰਵਰ ਵਿੱਚ ਸਮੱਸਿਆ ਆਈ। ਕਿਰਪਾ ਕਰਕੇ ਬਾਅਦ ਵਿੱਚ ਫਿਰ ਕੋਸ਼ਿਸ਼ ਕਰੋ।',
      not_found: 'ਇਸ ਕੋਡ ਦੀ ਕੋਈ ਕਲਾਊਡ ਕਾਪੀ ਨਹੀਂ ਮਿਲੀ। ਕੋਡ ਦੇਖ ਕੇ ਫਿਰ ਕੋਸ਼ਿਸ਼ ਕਰੋ।',
      conflict: 'ਉਸੇ ਵੇਲੇ ਕੋਈ ਹੋਰ ਡਿਵਾਈਸ ਸਿੰਕ ਕਰ ਰਿਹਾ ਸੀ। ਕਿਰਪਾ ਕਰਕੇ ਫਿਰ ਕੋਸ਼ਿਸ਼ ਕਰੋ।',
    },
  },
};

function when(ms: number, lang: Lang): string {
  return new Date(ms).toLocaleString(`${lang}-IN`, { dateStyle: 'medium', timeStyle: 'short' });
}

export function SyncCard({ lang }: { lang: Lang }) {
  const { sync, startSync, joinSync, syncNow, stopSync } = useApp();
  const t = L[lang];
  const [mode, setMode] = useState<'idle' | 'join' | 'stop'>('idle');
  const [input, setInput] = useState('');
  const [showCode, setShowCode] = useState(false);
  const [tried, setTried] = useState(false); // show errors only for this screen's own attempts

  const attempt = async (fn: () => Promise<boolean>, after?: () => void) => {
    setTried(true);
    if (await fn()) {
      setMode('idle');
      after?.();
    }
  };
  const error = tried && sync.error && !sync.busy ? t.errors[sync.error] : null;

  return (
    <Card>
      <H size={size.lg}>{t.title}</H>
      {sync.code ? (
        <>
          <IconText icon="check" color={colors.leafDark}>{t.on}</IconText>
          <Muted style={{ fontSize: size.xs }}>{sync.busy ? t.syncing : sync.lastAt ? t.last(when(sync.lastAt, lang)) : t.never}</Muted>
          {showCode ? (
            <View style={st.codeBox}>
              <Muted style={{ fontSize: size.xs }}>{t.yourCode}</Muted>
              <Text style={st.code} selectable>
                {formatSyncCode(sync.code)}
              </Text>
              <Muted style={{ fontSize: size.xs }}>{t.keepCode}</Muted>
            </View>
          ) : null}
          <Button label={showCode ? t.hide : t.show} tone="plain" onPress={() => setShowCode(!showCode)} />
          <Button label={sync.busy ? t.syncing : t.syncNow} disabled={sync.busy} onPress={() => attempt(syncNow)} />
          {mode === 'stop' ? (
            <View style={st.confirm}>
              <T>{t.stopSure}</T>
              <Button label={t.stopKeep} tone="plain" disabled={sync.busy} onPress={() => attempt(() => stopSync(false))} />
              <Button label={t.stopDelete} tone="red" disabled={sync.busy} onPress={() => attempt(() => stopSync(true))} />
              <Button label={t.cancel} tone="plain" onPress={() => setMode('idle')} />
            </View>
          ) : (
            <Button label={t.stop} tone="plain" onPress={() => setMode('stop')} />
          )}
        </>
      ) : (
        <>
          <Muted>{t.off}</Muted>
          <Muted style={{ fontSize: size.xs }}>{t.what}</Muted>
          {mode === 'join' ? (
            <View style={{ gap: 8 }}>
              <T bold>{t.codeLabel}</T>
              <TextInput
                value={input}
                onChangeText={(v) => setInput(v.slice(0, 32))}
                accessibilityLabel={t.codeLabel}
                placeholder="XXXX-XXXX-XXXX-XXXX-XXXX"
                autoCapitalize="characters"
                autoCorrect={false}
                autoComplete="off"
                style={st.input}
              />
              <Button
                label={sync.busy ? t.syncing : t.join}
                disabled={sync.busy || !parseSyncCode(input)}
                onPress={() => attempt(() => joinSync(input), () => setInput(''))}
              />
              <Button label={t.cancel} tone="plain" onPress={() => setMode('idle')} />
            </View>
          ) : (
            <>
              <Button label={sync.busy ? t.syncing : t.turnOn} disabled={sync.busy} onPress={() => attempt(startSync, () => setShowCode(true))} />
              <Button label={t.haveCode} tone="plain" onPress={() => setMode('join')} />
            </>
          )}
        </>
      )}
      {error ? (
        <View accessibilityLiveRegion="polite">
          <T style={{ color: colors.red }}>{error}</T>
        </View>
      ) : null}
    </Card>
  );
}

const st = StyleSheet.create({
  codeBox: { gap: 4, padding: 12, borderRadius: radius.md, backgroundColor: colors.primaryLight },
  code: { fontFamily: font.bold, fontSize: size.md, color: colors.primaryDark },
  confirm: { gap: 8, padding: 12, borderRadius: radius.md, backgroundColor: colors.redLight },
  input: {
    borderWidth: 2,
    borderColor: colors.line,
    borderRadius: radius.md,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: size.lg,
    fontFamily: font.regular,
    letterSpacing: 1,
    color: colors.ink,
  },
});
