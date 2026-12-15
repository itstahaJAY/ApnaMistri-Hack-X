import { useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';

import { t } from '../i18n';
import type { PriceOffer } from '../data/requests';
import { colors, createStyles, fonts, radii } from '../theme';
import { formatPkr } from '../utils/format';
import { AppText } from './AppText';
import { Button } from './Button';
import { withDots } from './dots';
import { CoinsIcon } from './icons';
import { BlockIcon, MinusIcon, NavigateIcon, PlusIcon, TickIcon } from './workerIcons';

type Props = {
  /** The customer's offer, or null while the worker has not made the opening one. */
  customerOffer: PriceOffer | null;
  /** Amount the field starts with. */
  suggestedPkr: number;
  onAccept: () => void;
  onSend: (amountPkr: number) => void;
  onCannotAgree: () => void;
};

const STEP = 100;
const MAX_DIGITS = 6;

/** Asks the worker to accept the customer's price, offer another one, or stop. */
export function PriceBiddingCard({
  customerOffer,
  suggestedPkr,
  onAccept,
  onSend,
  onCannotAgree,
}: Props) {
  const [amount, setAmount] = useState(suggestedPkr);

  const step = (change: number) =>
    setAmount((current) => Math.min(Math.max(current + change, STEP), 10 ** MAX_DIGITS - STEP));

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <CoinsIcon size={24} />
        <View style={styles.headerText}>
          <AppText weight="semibold" accessibilityRole="header" style={styles.title}>
            {t('Price Bidding')}
          </AppText>
          <AppText style={styles.subtitle}>
            {customerOffer
              ? t('Customer’s offer: {price}', { price: formatPkr(customerOffer.amountPkr) })
              : t('ML estimated starting price: {price}', { price: formatPkr(suggestedPkr) })}
          </AppText>
        </View>
      </View>

      <View style={styles.body}>
        <AppText weight="medium" style={styles.label}>
          {customerOffer ? t('Your counteroffer (PKR)') : t('Your opening offer (PKR)')}
        </AppText>
        <View style={styles.amountBox}>
          <View style={styles.amountRow}>
            <Pressable
              onPress={() => step(-STEP)}
              disabled={amount <= STEP}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel={t('Lower by {step}', { step: STEP })}
              style={({ pressed }) => [
                styles.round,
                styles.minus,
                (pressed || amount <= STEP) && styles.pressed,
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
            {withDots(t('{price} ▪ You can adjust the amount', { price: formatPkr(amount) }))}
          </AppText>
        </View>

        {customerOffer ? (
          <Button
            label={t('Accept {price}', { price: formatPkr(customerOffer.amountPkr) })}
            fontSize={11.6}
            leading={<TickIcon size={12} color={colors.creamText} />}
            onPress={onAccept}
            style={styles.button}
          />
        ) : null}
        <Button
          label={customerOffer ? t('Send counteroffer') : t('Send offer')}
          variant={customerOffer ? 'mint' : 'solid'}
          fontSize={11.6}
          leading={
            <NavigateIcon size={12} color={customerOffer ? colors.textGreen : colors.creamText} />
          }
          disabled={amount <= 0}
          onPress={() => onSend(amount)}
          style={styles.button}
        />
        <Button
          label={t('Can’t agree')}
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
