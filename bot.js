
const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');

const client = new Client({
    authStrategy: new LocalAuth(),
    puppeteer: { headless: true }
});

client.on('qr', (qr) => {
    qrcode.generate(qr, { small: true });
    console.log('Scan QR Code untuk login...');
});

client.on('ready', () => {
    console.log('✅ Bot siap digunakan!');
});

client.on('message', async msg => {
    const isGroup = msg.from.endsWith('@g.us');
    const linkRegex = /(https?:\/\/[^\s]+)|((www\.)?[^\s]+\.[a-z]{2,})/i;

    if (isGroup && linkRegex.test(msg.body)) {
        const chat = await msg.getChat();

        if (chat.isGroup) {
            const sender = await msg.getContact();
            const participants = await chat.participants;
            const senderIsAdmin = participants.find(p => p.id._serialized === sender.id._serialized && p.isAdmin);

            if (!senderIsAdmin) {
                try {
                    await msg.delete(true);
                    await chat.sendMessage(`@${sender.id.user} dilarang kirim link!`, {
                        mentions: [sender]
                    });
                } catch (err) {
                    console.log('❌ Gagal hapus pesan:', err);
                }
            }
        }
    }
});

client.initialize();
