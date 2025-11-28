const { MongoClient } = require('mongodb');

async function makeAdmin() {
  const email = 'maelsav100@gmail.com';
  const MONGODB_URI = 'mongodb+srv://hagtrdotcom:FtAvICxx4jhjfNXj@cluster0.cwitr0e.mongodb.net/?retryWrites=true&w=majority&appName=usefullinksbygigme';
  
  if (!MONGODB_URI) {
    console.error('MONGODB_URI not found');
    process.exit(1);
  }

  const client = new MongoClient(MONGODB_URI);

  try {
    await client.connect();
    console.log('Connected to MongoDB');

    const db = client.db();
    const result = await db.collection('users').updateOne(
      { email },
      { $set: { isAdmin: true } }
    );

    if (result.matchedCount === 0) {
      console.log(`No user found with email: ${email}`);
    } else {
      console.log(`Successfully made ${email} an admin`);
    }
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await client.close();
  }
}

makeAdmin();
