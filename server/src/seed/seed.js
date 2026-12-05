import { connectDB, disconnectDB } from '../config/db.js';
import { Counter, Lead, Payment, Plan, Property, PropertyStat, Report, SavedSearch, User } from '../models/index.js';
import { buildProperties, leadNames, plans, users } from './data.js';

async function seed() {
  await connectDB();
  console.log('[seed] clearing collections…');
  await Promise.all([User, Property, Lead, Plan, Payment, PropertyStat, SavedSearch, Report, Counter].map((M) => M.deleteMany({})));

  await Plan.insertMany(plans);
  const created = [];
  for (const data of users) {
    const plan = data.plan ? { ...data.plan, expiresAt: new Date(Date.now() + 180 * 864e5) } : undefined;
    created.push(await User.create({ ...data, plan }));
  }
  const [, broker, owner, buyer] = created;

  const props = [];
  for (const data of buildProperties([broker._id, broker._id, broker._id, owner._id])) props.push(await Property.create(data));
  await Property.syncIndexes();

  // Leads and daily view stats so the broker dashboard has real numbers to show.
  const channels = ['whatsapp', 'formulario', 'telefone', 'visita'];
  const leads = [];
  props.forEach((p, i) => {
    for (let k = 0; k < (i % 3) + 1; k++) {
      leads.push({
        property: p._id,
        owner: p.owner,
        name: leadNames[(i + k) % leadNames.length],
        phone: `1198${String(1000000 + i * 97 + k).slice(-7)}`,
        message: 'Olá! Tenho interesse neste imóvel. Ainda está disponível?',
        channel: channels[(i + k) % 4],
        status: k === 0 ? 'novo' : 'respondido',
        createdAt: new Date(Date.now() - (i * 2 + k) * 864e5),
      });
    }
  });
  await Lead.insertMany(leads);
  await Promise.all(props.map((p) => Property.updateOne({ _id: p._id }, { leadsCount: leads.filter((l) => l.property === p._id).length })));

  const stats = [];
  for (const p of props) {
    for (let d = 0; d < 56; d++) {
      const day = new Date(Date.now() - d * 864e5);
      day.setUTCHours(0, 0, 0, 0);
      stats.push({ property: p._id, owner: p.owner, day, views: 8 + ((d * 7 + p.price) % 23) + Math.round((56 - d) / 4) });
    }
  }
  await PropertyStat.insertMany(stats);

  buyer.favorites = [props[0]._id, props[6]._id];
  await buyer.save();

  console.log(`[seed] ${created.length} users, ${props.length} properties, ${leads.length} leads, ${plans.length} plans`);
  console.log('[seed] logins: admin@bateu.com.br/admin123 · carla@primeimoveis.com.br/corretor123 · roberto@email.com/dono123 · mariana@email.com/usuario123');
  await disconnectDB();
}

seed().catch(async (err) => {
  console.error('[seed] failed:', err);
  await disconnectDB();
  process.exit(1);
});
