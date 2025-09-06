import express from 'express';
import cors from 'cors';
import { v4 as uuidv4 } from 'uuid';
import { campaignService } from './service';

const app = express();
const PORT = 4000;

// Middleware
app.use(cors());
app.use(express.json());

// API Routes
app.get('/api/campaigns', (req, res) => {
  res.json(campaignService.getAllCampaigns());
});


app.post('/api/campaigns', (req, res) => {

  const { validFrom, validTo, amount, currency, prefix } = req.body;
  if (!validFrom || !validTo || !amount || !currency )
  {
    return res.status(400).send('Missing required campaign fields.');
  }
  
  const newCampaign = campaignService.createCampaign({ validFrom, validTo, amount, currency, prefix });
  res.status(201).json(newCampaign);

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
        res.status(404).send('Campaign not found.');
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
        res.status(404).send('Campaign not found.');
    }
    
});


app.post('/api/campaigns/:id/vouchers', (req, res) => {

  const { id } = req.params;
  const { count } = req.body;

  if (!count || typeof count !== 'number' || count <= 0)
  {
    return res.status(400).send('Invalid voucher count.');
  }

  const updatedCampaign = campaignService.generateVouchers(id, count);
  if (updatedCampaign)
  {
    res.status(201).json(updatedCampaign);
  }
  else
  {
    res.status(404).send('Campaign not found.');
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
        res.status(404).send('Campaign or vouchers not found.');
    }
});


app.listen(PORT, () => {
  console.log(`🚀 Server is running at http://localhost:${PORT}`);
});
