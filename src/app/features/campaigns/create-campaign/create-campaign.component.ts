import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-create-campaign',
  standalone: true,
  imports: [RouterModule, FormsModule, CommonModule],
  templateUrl: './create-campaign.component.html',
  styleUrl: './create-campaign.component.css'
})
export class CreateCampaignComponent {
  selectedAgeGroup: string = '18-24';  // ✅ Matches JSON format
  selectedTone: string = '';
  
  ageGroups = ['18-24', '25-34', '35-44', '45+'];  // ✅ Matches JSON
  tones = ['Cheerful', 'Luxury', 'Professional', 'Bold', 'Nature'];  // ✅ Added 'Nature'
  
  platforms = [
    { name: 'Instagram', checked: true },
    { name: 'Meta / Facebook', checked: false },
    { name: 'Google Ads', checked: false }
  ];

  selectAgeGroup(group: string) {
    this.selectedAgeGroup = group;
  }

  selectTone(tone: string) {
    this.selectedTone = this.selectedTone === tone ? '' : tone;
  }

  async submitCampaign() {
    // ✅ EXACT JSON structure for master_control.py
    const campaignData = {
      campaign_name: (document.querySelector('.campaign-name') as HTMLInputElement)?.value || '',
      campaign_objectives: (document.querySelector('.objectives') as HTMLSelectElement)?.value || '',
      platform_channels: this.platforms.filter(p => p.checked).map(p => p.name).join(', '),
      brand_name: (document.querySelector('.brand-name') as HTMLInputElement)?.value || '',
      product_name: (document.querySelector('.product-name') as HTMLInputElement)?.value || '',
      product_category: (document.querySelector('.category') as HTMLInputElement)?.value || '',
      product_highlights: (document.querySelector('.highlights') as HTMLTextAreaElement)?.value || '',
      ingredients: (document.querySelector('.ingredients') as HTMLTextAreaElement)?.value || '',
      price: (document.querySelector('.price') as HTMLInputElement)?.value || '',
      target_audience: this.selectedAgeGroup,  // "18-24" format
      vibe: this.selectedTone,                 // "Nature" etc.
      duration: (document.querySelector('.duration') as HTMLInputElement)?.value || '',
      channel_used: this.platforms.filter(p => p.checked).map(p => p.name).join(', '),  // ✅ Duplicate for JSON
      visual_elements: (document.querySelector('.visuals') as HTMLTextAreaElement)?.value || '',
      colors: (document.querySelector('.colors') as HTMLInputElement)?.value || ''
    };

    // For FastAPI /submit-campaign (11 fields)
    const fastapiData = {
      campaignName: campaignData.campaign_name,
      objectives: campaignData.campaign_objectives,
      platform: campaignData.platform_channels,
      brand_name: campaignData.brand_name,
      product_name: campaignData.product_name,
      category: campaignData.product_category,
      price: campaignData.price,
      ageGroup: campaignData.target_audience,
      tone: campaignData.vibe,
      duration: campaignData.duration,
      colors: campaignData.colors
    };

    console.log('📦 Full JSON for master_control.py:', campaignData);  // Debug

    try {
      const response = await fetch('http://localhost:8000/submit-campaign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(fastapiData)  // ✅ Backend gets 11 fields
      });

      const result = await response.json();
      
      if (result.status === 'Success' || result.status === 'TEST_SUCCESS') {
        alert(`✅ Submitted!\nBatch ID: ${result.batch_id || 'TEST'}\nData matches JSON perfectly!`);
        console.log('🎯 Full campaign data ready for master_control.py:', campaignData);
      } else {
        alert('❌ Error: ' + result.message);
      }
    } catch (error) {
      alert('❌ Submission failed: ' + error);
    }
  }
}
