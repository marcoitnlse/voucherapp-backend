import { campaignService } from './service';
import { Campaign } from './types';

// The describe block groups together related tests.
describe('Campaign Service', () => {

  // Clear the in-memory database to make sure tests are isolated.
  beforeEach(() => {
    campaignService.clearDatabase();
  });

  // First test: create and delete a campaign
  it('It should successfully create a new campaign and then delete it', () => {
    
    // Create
    const campaignData = { prefix: 'SUCCESS', amount: 1000, currency: 'SEK', validFrom: '2025-09-07', validTo: '2025-12-31' };
    const newCampaign = campaignService.createCampaign(campaignData);
    
    
    expect(newCampaign).not.toBeNull();   // Check if the campaign exists
    
    if (newCampaign)
    {
      expect(newCampaign.prefix).toBe('SUCCESS'); // Check if the prefix is correct
      expect(newCampaign.id).toEqual(expect.any(String)); // Check if a campaign id is generated
      expect(newCampaign.vouchers).toEqual([]); // Check that there are no vouchers initially
    
      // Delete
      const wasDeleted = campaignService.deleteCampaign(newCampaign.id);
    
      expect(wasDeleted).toBe(true); // Check if campaign is deleted

      let retrievedCampaign = campaignService.getCampaignById(newCampaign.id);
      expect(retrievedCampaign).toBeUndefined();   // Check if nothing with campaign id exists
    }
    
  });

  // Second test: fail to create
  it('It should not create a campaign with an already existing prefix', () => {
    
    const campaignData = { prefix: 'UNIQUE', amount: 1000, currency: 'SEK', validFrom: '2025-09-07', validTo: '2025-12-31' };
    campaignService.createCampaign(campaignData);

    // Try to create a second campaign with the same prefix
    const secondCampaignData = { prefix: 'UNIQUE', amount: 200, currency: 'EUR', validFrom: '2025-10-01', validTo: '2025-11-01' };
    const secondCampaign = campaignService.createCampaign(secondCampaignData);
    
    expect(secondCampaign).toBeNull();   // Check that the second campaign is not created (unique prefix constraint)
    
  });

  // Third test: create batch vouchers
  it('It should generate the correct number of vouchers for a campaign', () => {
    
    const campaignData = { prefix: 'VOUCHERS', amount: 1000, currency: 'SEK', validFrom: '2025-09-07', validTo: '2025-12-31' };
    const campaign = campaignService.createCampaign(campaignData) as Campaign;
    const voucherNumber = 5;

    // Generate vouchers
    const updatedCampaign = campaignService.generateVouchers(campaign.id, voucherNumber);
    
    expect(updatedCampaign).not.toBeNull();    // Check if the campaign exists
    if (updatedCampaign)
    {
        expect(updatedCampaign?.vouchers.length).toBe(voucherNumber); // Check that five vouchers are created
          for (let i = 0; i < updatedCampaign.vouchers.length; i++)     
          {
            expect( updatedCampaign.vouchers[i].code.startsWith('VOUCHERS-') ).toBe(true);    // Check that all vouchers have the right prefix
          }
    }
        
  });

});
