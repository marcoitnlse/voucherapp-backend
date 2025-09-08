import { v4 as uuidv4 } from 'uuid';
import { Campaign } from './types';

// Data layer. Consider moving it to a separate module if you want to use real database
const campaigns = new Map<string, Campaign>();

// Helper function to generate random alphanumeric codes for the vouchers
function generateRandomCode(length: number): string {

  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

  let result = '';
  for (let i = 0; i < length; i++)
  {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }

  return result;

}

export const campaignService = {

  createCampaign: (data: Omit<Campaign, 'id' | 'vouchers'>): Campaign | null => 
  {
    //const campaignPrefix = data.prefix || 'DISCOUNT';    //Add the default prefix DISCOUNT if no prefix has been entered

    // Check if the prefix is already in use and, in such a  case, return null
    const prefixExists = Array.from(campaigns.values()).some( (campaign) => campaign.prefix === data.prefix );
    if (prefixExists)
    {
      return null;
    }
  
    const newCampaign: Campaign = 
    {
      id: uuidv4(),
      ...data,
      vouchers: [],
    };
  
    campaigns.set(newCampaign.id, newCampaign);
    return newCampaign;
  
  },

  getAllCampaigns: (): Campaign[] => 
  {
    return Array.from(campaigns.values());
  },
  
  getCampaignById: (id: string): Campaign | undefined =>
  {
      return campaigns.get(id);
  },
  
  getCampaignByPrefix: (prefix: string): Campaign | undefined =>
  {
    return Array.from( campaigns.values() ).find( (campaign) => campaign.prefix === prefix );
  },

  deleteCampaign: (id: string): boolean =>
  {
    return campaigns.delete(id);
  },

  generateVouchers: (campaignId: string, count: number): Campaign | null =>
  {
  
    const campaign = campaigns.get(campaignId);
    if (!campaign)
    {
      return null;
    }

    const newVouchers = [];
    for (let i = 0; i < count; i++)
    {
      const randomPart = generateRandomCode(6);
      newVouchers.push({ code: `${campaign.prefix}-${randomPart}` });
    }

    campaign.vouchers.push(...newVouchers);
    return campaign;
    
  },
  
  getVouchersCsv: (campaignId: string): string | null =>
  {
  
      const campaign = campaigns.get(campaignId);
      if (!campaign || campaign.vouchers.length === 0) {
          return null;
      }
      
      const header = 'Voucher-code\n'; 
      const allVouchers = campaign.vouchers.map(v => v.code).join('\n');
      return header + allVouchers;
  },
  
  // This function is only for testing (called in service.test.ts)
  clearDatabase: () =>
  {
    campaigns.clear();
  },
  
};
