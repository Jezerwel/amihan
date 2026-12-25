// The emails of the Direct channel, as plain text. Pure: the server fills them and sends them (lib/server/mail.ts).
import { site } from '@/lib/site';
import { formatDate, type IsoDate } from './dates';
import { HOLD_HOURS } from './rules';

export type Mail = { subject: string; text: string };

export type StaySummary = {
  ref: string;
  placeName: string;
  placeWhere: string;
  checkIn: IsoDate;
  checkOut: IsoDate;
  nights: number;
  guests: number;
  guestName: string;
  estimatedTotal: string;
};

const sign = '\n\nWarm regards,\nAmihan Luxury Estate Collection';
const lines = (s: StaySummary) =>
  [
    `${s.placeName}, ${s.placeWhere}`,
    `Check-in: ${formatDate(s.checkIn)}, from ${site.checkInTime}`,
    `Check-out: ${formatDate(s.checkOut)}, by ${site.checkOutTime}`,
    `${s.nights} ${s.nights === 1 ? 'night' : 'nights'}, ${s.guests} ${s.guests === 1 ? 'guest' : 'guests'}`,
    `Estimated total: ${s.estimatedTotal}`,
    `Reference: ${s.ref}`,
  ].join('\n');

export const requestReceived = (s: StaySummary): Mail => ({
  subject: `We have your request for ${s.placeName}`,
  text: `Hello ${s.guestName},\n\nThank you for your booking request. We are holding these nights for you for ${HOLD_HOURS} hours while we check it, and we will reply by email before then.\n\n${lines(s)}\n\nThis is a request, not yet a confirmed stay, so please do not pay anything until we accept it. If you have a question in the meantime, just reply to this email.${sign}`,
});

export const requestAccepted = (s: StaySummary, paymentMessage: string): Mail => ({
  subject: `Accepted: ${s.placeName}, ${formatDate(s.checkIn)}`,
  text: `Hello ${s.guestName},\n\nWe have accepted your request, and we look forward to welcoming you.\n\n${paymentMessage.trim()}\n\n${lines(s)}${sign}`,
});

export const requestDeclined = (s: StaySummary, reason: string, idDeleted: boolean): Mail => ({
  subject: `Your request for ${s.placeName}`,
  text: `Hello ${s.guestName},\n\nThank you for asking to stay with us. We are sorry, we cannot accept your request for these dates.${reason.trim() ? `\n\n${reason.trim()}` : ''}\n\n${lines(s)}\n\n${idDeleted ? 'We have deleted the ID you sent us.' : 'We will delete the ID you sent us within a day.'} You are welcome to ask for other dates, or to look at our other places.${sign}`,
});

export const requestExpired = (s: StaySummary): Mail => ({
  subject: `Your request for ${s.placeName} has expired`,
  text: `Hello ${s.guestName},\n\nWe are sorry: we could not answer your request within ${HOLD_HOURS} hours, so these nights are no longer held for you. If you would still like to stay, please send a new request.\n\n${lines(s)}\n\nWe will delete the ID you sent us within a day.${sign}`,
});

export const stayCancelled = (s: StaySummary, reason: string): Mail => ({
  subject: `Cancelled: ${s.placeName}, ${formatDate(s.checkIn)}`,
  text: `Hello ${s.guestName},\n\nWe have cancelled your stay.${reason.trim() ? `\n\n${reason.trim()}` : ''}\n\n${lines(s)}\n\nIf you think this is a mistake, please reply to this email and we will look into it. We hope to welcome you another time.${sign}`,
});

export const staffNewRequest = (s: StaySummary, dashboardUrl: string): Mail => ({
  subject: `New request: ${s.placeName}, ${formatDate(s.checkIn)}`,
  text: `${s.guestName} asks to stay.\n\n${lines(s)}\n\nAccept or decline within ${HOLD_HOURS} hours, or the request expires:\n${dashboardUrl}`,
});

export const staffExpiringSoon = (s: StaySummary, dashboardUrl: string): Mail => ({
  subject: `Expires soon: ${s.guestName}, ${s.placeName}`,
  text: `This request expires in less than 4 hours.\n\n${lines(s)}\n\n${dashboardUrl}`,
});
