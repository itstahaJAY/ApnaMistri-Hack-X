import { useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';

import { t } from '../i18n';
import { colors, createStyles, fonts, radii } from '../theme';
import { formatPkr } from '../utils/format';
import { AppText } from './AppText';
import { Button } from './Button';
import { withDots } from './dots';
import { CoinsIcon } from './icons';
import { BlockIcon, MinusIcon, NavigateIcon, PlusIcon, TickIcon } from './workerIcons';

type Props = {
  workerOfferPkr: number;
  /** Amount the field starts with. */
  suggestedPkr: number;
  onAccept: () => void;
  onSend: (amountPkr: number) => void;
  onCannotAgree: () => void;
};

const STEP = 100;
/** Lowest counteroffer. */
const MIN_PKR = 300;
const MAX_DIGITS = 6;

/** First amount in the counteroffer field: a bit under the worker's price. */
export const suggestedCounter = (offerPkr: number) => Math.max(offerPkr - 2 * STEP, MIN_PKR);

/** Asks the customer to accept the worker's price, offer another one, or stop. */
export function PriceBiddingCard({
  workerOfferPkr,
  suggestedPkr,
  onAccept,
  onSend,
  onCannotAgree,
}: Props) {
  const [amount, setAmount] = useState(suggestedPkr);

  const step = (change: number) =>
    setAmount((current) => Math.min(Math.max(current + change, MIN_PKR), 10 ** MAX_DIGITS - STEP));

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <CoinsIcon size={24} />
        <View style={styles.headerText}>
          <AppText weight="semibold" accessibilityRole="header" style={styles.title}>
            {t('Price Bidding')}
          </AppText>
          <AppText style={styles.subtitle}>
            {t('Worker’s offer: {price}', { price: formatPkr(workerOfferPkr) })}
          </AppText>
        </View>
      </View>

      <View style={styles.body}>
        <AppText weight="medium" style={styles.label}>
          {t('Your counteroffer (PKR)')}
        </AppText>
        <View style={styles.amountBox}>
          <View style={styles.amountRow}>
            <Pressable
              onPress={() => step(-STEP)}
              disabled={amount <= MIN_PKR}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel={t('Lower by {step}', { step: STEP })}
              style={({ pressed }) => [
                styles.round,
                styles.minus,
                (pressed || amount <= MIN_PKR) && styles.pressed,
              ]}
            >
              <MinusIcon size={11} color={colors.creamText} />
            </Pressable>
            <TextInput
              value={amount ? formatPkr(amount).replace('PKR ', '') : ''}
              onChangeText={(text) =>
                setAmount(Number(text.replace(/\D/g, '').slice(0, MAX_DIGITS)))
              }
              keyboardType="number-pad"
              accessibilityLabel={t('Offer in rupees')}
              selectTextOnFocus
              maxFontSizeMultiplier={1.2}
              style={styles.amount}
            />
            <Pressable
              onPress={() => step(STEP)}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel={t('Raise by {step}', { step: STEP })}
              style={({ pressed }) => [styles.round, pressed && styles.pressed]}
            >
              <PlusIcon size={11} color={colors.creamText} />
            </Pressable>
          </View>
          <AppText style={styles.hint}>
            {amount < MIN_PKR
              ? t('The lowest offer is {price}', { price: formatPkr(MIN_PKR) })
              : withDots(t('{price} ▪ You can adjust the amount', { price: formatPkr(amount) }))}
          </AppText>
        </View>

        <Button
          label={t('Accept {price}', { price: formatPkr(workerOfferPkr) })}
          fontSize={11.6}
          leading={<TickIcon size={12} color={colors.creamText} />}
          onPress={onAccept}
          style={styles.button}
        />
        <Button
          label={t('Send counteroffer')}
          variant="mint"
          fontSize={11.6}
          leading={<NavigateIcon size={12} color={colors.textGreen} />}
          disabled={amount < MIN_PKR}
          onPress={() => onSend(amount)}
          style={styles.button}
        />
        <Button
          label={t('Can’t agree, find another worker')}
          variant="sand"
          fontSize={11.6}
          leading={<BlockIcon size={12.6} />}
          onPress={onCannotAgree}
          style={styles.button}
        />
      </View>
    </View>
  );
}

const styles = createStyles({
  card: {
    marginTop: 2,
    marginLeft: 33,
    borderRadius: 13,
    backgroundColor: colors.green,
    boxShadow: '0px 2px 6px rgba(120, 95, 45, 0.35)',
  },
  header: {
    minHeight: 42,
    paddingVertical: 7,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9.4,
  },
  headerText: { flex: 1 },
  title: { fontSize: 13.2, lineHeight: 17.4, color: colors.creamText },
  subtitle: { fontSize: 9.9, lineHeight: 14, color: colors.headerSubtitle },
  body: {
    paddingTop: 8,
    paddingHorizontal: 8.6,
    paddingBottom: 9.2,
    gap: 7.6,
    borderRadius: 13,
    backgroundColor: colors.cream,
  },
  label: { marginLeft: 2, fontSize: 10.2, lineHeight: 14, color: colors.avatarRing },
  amountBox: { paddingBottom: 6, borderRadius: 9, backgroundColor: colors.parchment },
  amountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 3,
  },
  round: {
    width: 26,
    height: 26,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 13,
    backgroundColor: colors.confirmedIcon,
  },
  minus: { backgroundColor: colors.avatarRing },
  amount: {
    width: 118,
    height: 29,
    padding: 0,
    borderRadius: 14.5,
    backgroundColor: colors.creamEdge,
    fontFamily: fonts.bold,
    fontSize: 16.4,
    textAlign: 'center',
    textAlignVertical: 'center',
    includeFontPadding: false,
    color: colors.textGreen,
  },
  hint: {
    marginTop: 2,
    fontSize: 9.3,
    lineHeight: 13,
    textAlign: 'center',
    color: colors.textMuted,
  },
  button: { minHeight: 30, borderRadius: radii.pill },
  pressed: { opacity: 0.6 },
});
