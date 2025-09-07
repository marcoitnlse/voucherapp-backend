import express from 'express';
import cors from 'cors';
import { v4 as uuidv4 } from 'uuid';
import { campaignService } from './service';

const app = express();
const PORT = 4000;


app.use(cors());
app.use(express.json());


// Sanity check
app.get('/', (req, res) => {
  res.send('Voucher Campaign API is running!');
});


app.get('/api/campaigns', (req, res) => {

  // Check if a prefix was provided to get a specific campaign
  const { prefix } = req.query;
  if (prefix && typeof prefix === 'string')
  {
    const campaign = campaignService.getCampaignByPrefix(prefix);
    if (campaign)
    {
      // Return campaign with the provided prefix
      res.json(campaign);      
    }
    else
    {
      res.status(404).send(`Campaign with prefix '${prefix}' not found.`);
    }
  }
  else
  {
    // If no prefix is provided, return all campaigns
    res.json(campaignService.getAllCampaigns());
  }
  
});


app.post('/api/campaigns', (req, res) => {

  const { validFrom, validTo, amount, currency, prefix } = req.body;
  if (!validFrom || !validTo || !amount || !currency || !prefix )
  {
    return res.status(400).send('Missing required fields.\n');
  }
  
  const newCampaign = campaignService.createCampaign({ validFrom, validTo, amount, currency, prefix });
  if (newCampaign)
  {
    res.status(201).json(newCampaign);
  }
  else
  {
    res.status(409).send('Error: already existing campaign with this prefix\n');
  }

});


app.delete('/api/campaigns/:id', (req, res) => {

    const { id } = req.params;
    const success = campaignService.deleteCampaign(id);
    if (success) 
    {
        res.status(204).send();
    }
    else
    {
        res.status(404).send('Campaign not found.\n');
    }
    
});


app.get('/api/campaigns/:id/vouchers', (req, res) => {

    const { id } = req.params;
    const campaign = campaignService.getCampaignById(id);
    if (campaign)
    {
        res.json(campaign.vouchers);
    }
    else
    {
        res.status(404).send('Campaign not found.\n');
    }
    
});


app.post('/api/campaigns/:id/vouchers', (req, res) => {

  const { id } = req.params;
  const { count } = req.body;

  if (!count || typeof count !== 'number' || count <= 0)
  {
    return res.status(400).send('Invalid voucher count.\n');
  }

  const updatedCampaign = campaignService.generateVouchers(id, count);
  if (updatedCampaign)
  {
    res.status(201).json(updatedCampaign);
  }
  else
  {
    res.status(404).send('Campaign not found.\n');
  }
  
});


app.get('/api/campaigns/:id/vouchers/download', (req, res) => {

    const { id } = req.params;
    const csvData = campaignService.getVouchersCsv(id);
    
    if (csvData)
    {
        res.header('Content-Type', 'text/csv');
        res.attachment(`vouchers-campaign-${id}.csv`);
        res.send(csvData);
    }
    else
    {
        res.status(404).send('Campaign or vouchers not found.\n');
    }
});


app.get('/api/vouchers/download', (req, res) => {
  
  const { prefix } = req.query;

  if (!prefix || typeof prefix !== 'string')
  {
    return res.status(400).send('A prefix query parameter is required.');
  }

  const campaign = campaignService.getCampaignByPrefix(prefix);

  if (!campaign)
  {
    return res.status(404).send(`Campaign with prefix '${prefix}' not found.`);
  }

  const csvData = campaignService.getVouchersCsv(campaign.id);

  if (csvData)
  {
    res.header('Content-Type', 'text/csv');
    res.attachment(`vouchers-${prefix}.csv`);
    res.send(csvData);
  }
  else
  {
    res.status(404).send('No existing vouchers for this campaign.');
  }
  
});


app.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}`);
});
